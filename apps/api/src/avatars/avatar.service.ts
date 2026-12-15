import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toPublicUser } from '../auth/to-public-user';

// The browser crops and shrinks the photo to a 512px square before sending
// it (around 50 to 150 KB); this cap only stops a request that skipped that.
export const MAX_AVATAR_BYTES = 1024 * 1024;

// What a photo may be, told by its first bytes rather than by the name or
// the type the browser claims. SVG is left out on purpose: it can carry
// script.
function detectImageType(data: Buffer): string | null {
  if (
    data.length >= 3 &&
    data[0] === 0xff &&
    data[1] === 0xd8 &&
    data[2] === 0xff
  ) {
    return 'image/jpeg';
  }
  if (
    data.length >= 8 &&
    data
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return 'image/png';
  }
  if (
    data.length >= 12 &&
    data.subarray(0, 4).toString('ascii') === 'RIFF' &&
    data.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

@Injectable()
export class AvatarService {
  constructor(private readonly prisma: PrismaService) {}

  // A client's own photo (2026-12-15). A developer's comes from GitHub and is
  // written again from there, so it is not uploaded here. `apiOrigin` is
  // where this API answers, so users.image is an address any page can load.
  async upload(
    user: User,
    file: Express.Multer.File | undefined,
    apiOrigin: string,
  ) {
    if (user.accountKind !== 'client') {
      throw new ForbiddenException({ code: 'AVATAR_MANAGED_BY_GITHUB' });
    }
    if (!file || file.size === 0) {
      throw new BadRequestException({ code: 'AVATAR_MISSING' });
    }
    if (file.size > MAX_AVATAR_BYTES) {
      throw new BadRequestException({ code: 'AVATAR_TOO_LARGE' });
    }
    const mimeType = detectImageType(file.buffer);
    if (!mimeType) {
      throw new BadRequestException({ code: 'AVATAR_NOT_AN_IMAGE' });
    }

    const data = Uint8Array.from(file.buffer);
    // The version in the address changes with every upload, so the old
    // photo cached for a year is never shown in place of the new one.
    const image = `${apiOrigin}/users/${user.id}/avatar?v=${Date.now()}`;
    const [, updated] = await this.prisma.$transaction([
      this.prisma.userAvatar.upsert({
        where: { userId: user.id },
        create: { userId: user.id, data, mimeType },
        update: { data, mimeType },
      }),
      this.prisma.user.update({ where: { id: user.id }, data: { image } }),
    ]);
    return toPublicUser(updated);
  }

  async remove(user: User) {
    if (user.accountKind !== 'client') {
      throw new ForbiddenException({ code: 'AVATAR_MANAGED_BY_GITHUB' });
    }
    const [, updated] = await this.prisma.$transaction([
      this.prisma.userAvatar.deleteMany({ where: { userId: user.id } }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { image: null },
      }),
    ]);
    return toPublicUser(updated);
  }

  async find(userId: string) {
    const avatar = await this.prisma.userAvatar.findUnique({
      where: { userId },
    });
    if (!avatar) {
      throw new NotFoundException();
    }
    return { data: Buffer.from(avatar.data), mimeType: avatar.mimeType };
  }
}
