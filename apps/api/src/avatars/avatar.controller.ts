import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Put,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { User } from '@prisma/client';
import type { Request, Response } from 'express';
import { CurrentUser } from '../auth/current-user.decorator';
import { SessionGuard } from '../auth/session.guard';
import { AvatarService, MAX_AVATAR_BYTES } from './avatar.service';

// Where this API answers, as the browser reached it. `trust proxy` (main.ts)
// makes this the public https origin behind Railway's proxy.
function apiOrigin(req: Request) {
  return `${req.protocol}://${req.get('host')}`;
}

@Controller()
export class AvatarController {
  constructor(private readonly avatars: AvatarService) {}

  @Put('auth/me/avatar')
  @UseGuards(SessionGuard)
  // A little above the service's own cap, so an oversized photo is refused
  // with the service's code rather than multer's generic error.
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_AVATAR_BYTES + 1 } }),
  )
  upload(
    @CurrentUser() user: User,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: Request,
  ) {
    return this.avatars.upload(user, file, apiOrigin(req));
  }

  @Delete('auth/me/avatar')
  @UseGuards(SessionGuard)
  remove(@CurrentUser() user: User) {
    return this.avatars.remove(user);
  }

  // Public, like a GitHub avatar: an <img> on another origin carries no
  // session, and the address holds an unguessable id. Cached for a year: a
  // new photo gets a new address (see AvatarService.upload).
  @Get('users/:userId/avatar')
  async serve(
    @Param('userId', new ParseUUIDPipe()) userId: string,
    @Res() res: Response,
  ) {
    const { data, mimeType } = await this.avatars.find(userId);
    res.set({
      'Content-Type': mimeType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    res.send(data);
  }
}
