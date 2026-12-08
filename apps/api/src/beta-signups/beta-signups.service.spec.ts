import { Prisma } from '@prisma/client';
import type { MailerService } from '../mailer/mailer.service';
import {
  asPrismaService,
  createPrismaMock,
  type PrismaMock,
} from '../test/prisma-mock';
import { BetaSignupsService } from './beta-signups.service';

describe('BetaSignupsService', () => {
  let prisma: PrismaMock;
  let mailer: { sendBetaConfirmation: jest.Mock };
  let service: BetaSignupsService;

  beforeEach(() => {
    prisma = createPrismaMock();
    mailer = { sendBetaConfirmation: jest.fn().mockResolvedValue(undefined) };
    service = new BetaSignupsService(
      asPrismaService(prisma),
      mailer as unknown as MailerService,
    );
    prisma.betaSignup.findUnique.mockResolvedValue(null);
    prisma.betaSignup.create.mockResolvedValue({ id: 'signup-1' });
    prisma.betaSignup.update.mockResolvedValue({ id: 'signup-1' });
  });

  it('stores a new address lowercased, confirms it, and records the send', async () => {
    await service.signUp({ email: '  Camille@Agence.FR ', locale: 'en' });

    expect(prisma.betaSignup.create).toHaveBeenCalledWith({
      data: { email: 'camille@agence.fr', locale: 'en' },
      select: { id: true },
    });
    expect(mailer.sendBetaConfirmation).toHaveBeenCalledWith({
      to: 'camille@agence.fr',
      locale: 'en',
    });
    expect(prisma.betaSignup.update).toHaveBeenCalledWith({
      where: { id: 'signup-1' },
      data: { confirmationSentAt: expect.any(Date) },
    });
  });

  it('defaults to French when the form sends no locale', async () => {
    await service.signUp({ email: 'camille@agence.fr' });

    expect(prisma.betaSignup.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { email: 'camille@agence.fr', locale: 'fr' },
      }),
    );
  });

  it('does nothing for an address already on the list', async () => {
    prisma.betaSignup.findUnique.mockResolvedValue({ id: 'signup-0' });

    await expect(
      service.signUp({ email: 'camille@agence.fr' }),
    ).resolves.toBeUndefined();

    expect(prisma.betaSignup.create).not.toHaveBeenCalled();
    expect(mailer.sendBetaConfirmation).not.toHaveBeenCalled();
  });

  it('treats a concurrent duplicate as already signed up', async () => {
    prisma.betaSignup.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(
      service.signUp({ email: 'camille@agence.fr' }),
    ).resolves.toBeUndefined();
    expect(mailer.sendBetaConfirmation).not.toHaveBeenCalled();
  });

  it('keeps the signup when the confirmation cannot be sent', async () => {
    mailer.sendBetaConfirmation.mockRejectedValue(
      new Error('MAIL_FROM is not configured.'),
    );

    await expect(
      service.signUp({ email: 'camille@agence.fr' }),
    ).resolves.toBeUndefined();

    expect(prisma.betaSignup.create).toHaveBeenCalled();
    expect(prisma.betaSignup.update).not.toHaveBeenCalled();
  });

  it('lets any other storage error through', async () => {
    prisma.betaSignup.create.mockRejectedValue(new Error('database down'));

    await expect(
      service.signUp({ email: 'camille@agence.fr' }),
    ).rejects.toThrow('database down');
  });
});
