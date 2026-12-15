import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '@prisma/client';
import {
  asPrismaService,
  createPrismaMock,
  type PrismaMock,
} from '../test/prisma-mock';
import { AvatarService, MAX_AVATAR_BYTES } from './avatar.service';

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0, 0, 0, 0]),
  Buffer.from('WEBP'),
]);

function file(buffer: Buffer, size = buffer.length) {
  return { buffer, size } as Express.Multer.File;
}

const client = {
  id: 'c0ffee00-0000-4000-8000-000000000001',
  accountKind: 'client',
  passwordHash: 'hash',
} as User;
const developer = { ...client, accountKind: 'developer' } as User;

describe('AvatarService', () => {
  let prisma: PrismaMock;
  let service: AvatarService;

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new AvatarService(asPrismaService(prisma));
    prisma.userAvatar.upsert.mockResolvedValue({});
    prisma.userAvatar.deleteMany.mockResolvedValue({ count: 1 });
    prisma.user.update.mockImplementation(({ data }: { data: object }) =>
      Promise.resolve({ ...client, ...data }),
    );
  });

  describe('upload', () => {
    it.each([
      ['JPEG', JPEG, 'image/jpeg'],
      ['PNG', PNG, 'image/png'],
      ['WebP', WEBP, 'image/webp'],
    ])(
      'stores a %s photo and points the user at the route serving it',
      async (_, buffer, mimeType) => {
        jest.spyOn(Date, 'now').mockReturnValue(1234);

        const user = await service.upload(
          client,
          file(buffer),
          'https://api.example.com',
        );

        expect(prisma.userAvatar.upsert).toHaveBeenCalledWith({
          where: { userId: client.id },
          create: {
            userId: client.id,
            data: Uint8Array.from(buffer),
            mimeType,
          },
          update: { data: Uint8Array.from(buffer), mimeType },
        });
        expect(user.image).toBe(
          `https://api.example.com/users/${client.id}/avatar?v=1234`,
        );
        expect(user).not.toHaveProperty('passwordHash');
      },
    );

    it('refuses a developer, whose photo comes from GitHub', async () => {
      await expect(
        service.upload(developer, file(JPEG), 'https://api.example.com'),
      ).rejects.toBeInstanceOf(ForbiddenException);
      expect(prisma.userAvatar.upsert).not.toHaveBeenCalled();
    });

    it('refuses a request without a file', async () => {
      await expect(
        service.upload(client, undefined, 'https://api.example.com'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('refuses a photo over the size cap', async () => {
      await expect(
        service.upload(
          client,
          file(JPEG, MAX_AVATAR_BYTES + 1),
          'https://api.example.com',
        ),
      ).rejects.toMatchObject({
        response: { code: 'AVATAR_TOO_LARGE' },
      });
    });

    it('refuses anything that is not a JPEG, PNG or WebP by its bytes', async () => {
      await expect(
        service.upload(
          client,
          file(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')),
          'https://api.example.com',
        ),
      ).rejects.toMatchObject({
        response: { code: 'AVATAR_NOT_AN_IMAGE' },
      });
      expect(prisma.userAvatar.upsert).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deletes the photo and clears the user image', async () => {
      const user = await service.remove(client);

      expect(prisma.userAvatar.deleteMany).toHaveBeenCalledWith({
        where: { userId: client.id },
      });
      expect(user.image).toBeNull();
    });

    it('refuses a developer', async () => {
      await expect(service.remove(developer)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });
  });

  describe('find', () => {
    it('returns the stored photo', async () => {
      prisma.userAvatar.findUnique.mockResolvedValue({
        data: Uint8Array.from(JPEG),
        mimeType: 'image/jpeg',
      });

      await expect(service.find(client.id)).resolves.toEqual({
        data: JPEG,
        mimeType: 'image/jpeg',
      });
    });

    it('answers not found when there is none', async () => {
      prisma.userAvatar.findUnique.mockResolvedValue(null);

      await expect(service.find(client.id)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
