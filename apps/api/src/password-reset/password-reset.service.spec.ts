import { BadRequestException, Logger } from '@nestjs/common';
import * as argon2 from 'argon2';
import type { MailerService } from '../mailer/mailer.service';
import {
  asPrismaService,
  createPrismaMock,
  type PrismaMock,
} from '../test/prisma-mock';
import {
  hashResetToken,
  PASSWORD_RESET_TTL_MS,
  PasswordResetService,
} from './password-reset.service';

describe('PasswordResetService', () => {
  let prisma: PrismaMock;
  let mailer: { sendPasswordReset: jest.Mock };
  let service: PasswordResetService;
  const client = {
    id: 'user-1',
    email: 'sophie@cabinet.fr',
    passwordHash: 'old-hash',
  };

  beforeEach(() => {
    process.env.WEB_ORIGIN = 'http://localhost:3000';
    prisma = createPrismaMock();
    mailer = { sendPasswordReset: jest.fn().mockResolvedValue(undefined) };
    service = new PasswordResetService(
      asPrismaService(prisma),
      mailer as unknown as MailerService,
    );
    prisma.passwordReset.deleteMany.mockResolvedValue({ count: 0 });
    prisma.passwordReset.create.mockResolvedValue({ id: 'reset-1' });
    prisma.$transaction.mockResolvedValue([]);
  });

  describe('request', () => {
    it('stores only the hash of a fresh token and emails the link that carries it', async () => {
      prisma.user.findUnique.mockResolvedValue(client);

      await service.request({ email: '  Sophie@Cabinet.FR ', locale: 'en' });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'sophie@cabinet.fr' },
      });
      const { link } = mailer.sendPasswordReset.mock.calls[0][0] as {
        link: URL;
      };
      expect(link.origin).toBe('http://localhost:3000');
      expect(link.pathname).toBe('/en/reset-password');
      const token = link.searchParams.get('token')!;
      expect(token).toHaveLength(43);

      const { data } = prisma.passwordReset.create.mock.calls[0][0] as {
        data: { userId: string; tokenHash: string; expiresAt: Date };
      };
      expect(data.userId).toBe('user-1');
      expect(data.tokenHash).toBe(hashResetToken(token));
      expect(data.tokenHash).not.toContain(token);
      expect(data.expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(
        PASSWORD_RESET_TTL_MS,
      );
      expect(mailer.sendPasswordReset).toHaveBeenCalledWith({
        to: 'sophie@cabinet.fr',
        locale: 'en',
        link,
      });
    });

    it('replaces the links not used yet, so only the latest works', async () => {
      prisma.user.findUnique.mockResolvedValue(client);

      await service.request({ email: 'sophie@cabinet.fr' });

      expect(prisma.passwordReset.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', usedAt: null },
      });
    });

    it('defaults to French when the page sends no locale', async () => {
      prisma.user.findUnique.mockResolvedValue(client);

      await service.request({ email: 'sophie@cabinet.fr' });

      expect(mailer.sendPasswordReset).toHaveBeenCalledWith(
        expect.objectContaining({ locale: 'fr' }),
      );
    });

    it('does nothing for an address with no account, and says so to nobody', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.request({ email: 'nobody@nowhere.fr' }),
      ).resolves.toBeUndefined();
      expect(prisma.passwordReset.create).not.toHaveBeenCalled();
      expect(mailer.sendPasswordReset).not.toHaveBeenCalled();
    });

    it('does nothing for a developer, who signs in with GitHub and has no password', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...client,
        passwordHash: null,
      });

      await service.request({ email: 'sophie@cabinet.fr' });

      expect(prisma.passwordReset.create).not.toHaveBeenCalled();
      expect(mailer.sendPasswordReset).not.toHaveBeenCalled();
    });

    it('answers the same when the email cannot be sent', async () => {
      prisma.user.findUnique.mockResolvedValue(client);
      mailer.sendPasswordReset.mockRejectedValue(new Error('down'));

      await expect(
        service.request({ email: 'sophie@cabinet.fr' }),
      ).resolves.toBeUndefined();
    });

    describe('when the email cannot be sent', () => {
      const originalEnv = process.env.NODE_ENV;
      let warn: jest.SpyInstance;

      beforeEach(() => {
        prisma.user.findUnique.mockResolvedValue(client);
        mailer.sendPasswordReset.mockRejectedValue(new Error('down'));
        warn = jest
          .spyOn(Logger.prototype, 'warn')
          .mockImplementation(() => undefined);
      });

      afterEach(() => {
        process.env.NODE_ENV = originalEnv;
        warn.mockRestore();
      });

      it('prints the link in local dev so the flow can be tested', async () => {
        process.env.NODE_ENV = 'development';

        await service.request({ email: 'sophie@cabinet.fr' });

        expect(warn).toHaveBeenCalledWith(
          expect.stringMatching(/reset-password\?token=/),
        );
      });

      it('never prints the link in production', async () => {
        process.env.NODE_ENV = 'production';

        await service.request({ email: 'sophie@cabinet.fr' });

        expect(warn).not.toHaveBeenCalledWith(expect.stringMatching(/token=/));
      });
    });
  });

  describe('confirm', () => {
    const valid = {
      id: 'reset-1',
      userId: 'user-1',
      usedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
    };

    it('sets the new password, spends the link and signs the person out everywhere', async () => {
      prisma.passwordReset.findUnique.mockResolvedValue(valid);
      prisma.passwordReset.update.mockReturnValue('spend');
      prisma.user.update.mockReturnValue('set-password');
      prisma.session.deleteMany.mockReturnValue('sign-out');
      prisma.passwordReset.deleteMany.mockReturnValue('drop-others');

      await service.confirm({ token: 'the-token', password: 'a-new-password' });

      expect(prisma.passwordReset.findUnique).toHaveBeenCalledWith({
        where: { tokenHash: hashResetToken('the-token') },
      });
      expect(prisma.passwordReset.update).toHaveBeenCalledWith({
        where: { id: 'reset-1' },
        data: { usedAt: expect.any(Date) },
      });
      const { data } = prisma.user.update.mock.calls[0][0] as {
        data: { passwordHash: string };
      };
      await expect(
        argon2.verify(data.passwordHash, 'a-new-password'),
      ).resolves.toBe(true);
      expect(prisma.session.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
      });
      expect(prisma.$transaction).toHaveBeenCalledWith([
        'spend',
        'set-password',
        'sign-out',
        'drop-others',
      ]);
    });

    it.each([
      ['unknown', null],
      ['already used', { ...valid, usedAt: new Date() }],
      ['expired', { ...valid, expiresAt: new Date(Date.now() - 1) }],
    ])('refuses a link that is %s', async (_label, row) => {
      prisma.passwordReset.findUnique.mockResolvedValue(row);

      await expect(
        service.confirm({ token: 'the-token', password: 'a-new-password' }),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.user.update).not.toHaveBeenCalled();
      expect(prisma.$transaction).not.toHaveBeenCalled();
    });
  });
});
