import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'crypto';
import { MailerService } from '../mailer/mailer.service';
import { PrismaService } from '../prisma/prisma.service';
import type { ConfirmPasswordResetDto } from './dto/confirm-password-reset.dto';
import type { RequestPasswordResetDto } from './dto/request-password-reset.dto';

export const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

export function hashResetToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class PasswordResetService {
  private readonly logger = new Logger(PasswordResetService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailer: MailerService,
  ) {}

  // Answers the same whether the address has an account or not, so the form
  // cannot be used to learn who is a client. Only an account with a password
  // gets an email: a developer signs in with GitHub and has none to reset.
  // A new request replaces the ones not used yet, so only the latest link
  // works.
  async request(dto: RequestPasswordResetDto): Promise<void> {
    const email = dto.email.trim().toLowerCase();
    const locale = dto.locale ?? 'fr';

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) return;

    const token = randomBytes(32).toString('base64url');
    await this.prisma.passwordReset.deleteMany({
      where: { userId: user.id, usedAt: null },
    });
    await this.prisma.passwordReset.create({
      data: {
        userId: user.id,
        tokenHash: hashResetToken(token),
        expiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
      },
    });

    const link = new URL(`/${locale}/reset-password`, process.env.WEB_ORIGIN);
    link.searchParams.set('token', token);
    try {
      await this.mailer.sendPasswordReset({ to: email, locale, link });
    } catch (error) {
      // Still 204: saying the send failed would tell the caller the address
      // has an account.
      this.logger.warn(
        `Password reset for user ${user.id} not sent: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
      // Local dev runs without a mail provider: print the link so the flow
      // can still be tested. Never in production, where it would put a
      // working credential in the logs.
      if (process.env.NODE_ENV !== 'production') {
        this.logger.warn(`Password reset link (dev only): ${link.toString()}`);
      }
    }
  }

  // Sets the new password and signs the person out everywhere: whoever had
  // their old password must not keep a session. The link works once.
  async confirm(dto: ConfirmPasswordResetDto): Promise<void> {
    const reset = await this.prisma.passwordReset.findUnique({
      where: { tokenHash: hashResetToken(dto.token) },
    });
    if (!reset || reset.usedAt || reset.expiresAt < new Date()) {
      throw new BadRequestException({
        code: 'INVALID_RESET_TOKEN',
        message: 'This link is invalid or has expired.',
      });
    }

    const passwordHash = await argon2.hash(dto.password);
    await this.prisma.$transaction([
      this.prisma.passwordReset.update({
        where: { id: reset.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: reset.userId },
        data: { passwordHash },
      }),
      this.prisma.session.deleteMany({ where: { userId: reset.userId } }),
      this.prisma.passwordReset.deleteMany({
        where: { userId: reset.userId, usedAt: null },
      }),
    ]);
  }
}
