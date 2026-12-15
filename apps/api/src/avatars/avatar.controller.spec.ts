import type { User } from '@prisma/client';
import type { Request, Response } from 'express';
import { AvatarController } from './avatar.controller';
import type { AvatarService } from './avatar.service';

describe('AvatarController', () => {
  const service = {
    upload: jest.fn().mockResolvedValue({ id: 'u' }),
    remove: jest.fn().mockResolvedValue({ id: 'u' }),
    find: jest
      .fn()
      .mockResolvedValue({ data: Buffer.from([1, 2]), mimeType: 'image/png' }),
  };
  const controller = new AvatarController(service as unknown as AvatarService);
  const user = { id: 'u' } as User;

  it('uploads with the origin the API was reached at', async () => {
    const file = { size: 2 } as Express.Multer.File;
    const req = {
      protocol: 'https',
      get: (name: string) => (name === 'host' ? 'api.example.com' : undefined),
    } as unknown as Request;

    await controller.upload(user, file, req);

    expect(service.upload).toHaveBeenCalledWith(
      user,
      file,
      'https://api.example.com',
    );
  });

  it('removes the photo of the person signed in', async () => {
    await controller.remove(user);

    expect(service.remove).toHaveBeenCalledWith(user);
  });

  it('serves the photo with its type, cached for a year', async () => {
    const res = { set: jest.fn(), send: jest.fn() };

    await controller.serve('u', res as unknown as Response);

    expect(res.set).toHaveBeenCalledWith(
      expect.objectContaining({
        'Content-Type': 'image/png',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      }),
    );
    expect(res.send).toHaveBeenCalledWith(Buffer.from([1, 2]));
  });
});
