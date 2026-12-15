import { Injectable, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { MailerService } from '../mailer/mailer.service';
import { PrismaService } from '../prisma/prisma.service';
import type { CreateBetaSignupDto } from './dto/create-beta-signup.dto';

@Injectable()
export class BetaSignupsService {
  private readonly logger = new Logger(BetaSignupsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailer: MailerService,
  ) {}

  // Answers the same whether the address is new or already on the list, so
  // the form cannot be used to learn who signed up. Only a new address gets
  // the confirmation email: a second click sends nothing twice.
  async signUp(dto: CreateBetaSignupDto): Promise<void> {
    const email = dto.email.trim().toLowerCase();
    const locale = dto.locale ?? 'fr';

    const existing = await this.prisma.betaSignup.findUnique({
      where: { email },
    });
    if (existing) return;

    let signup: { id: string };
    try {
      signup = await this.prisma.betaSignup.create({
        data: { email, locale },
        select: { id: true },
      });
    } catch (error) {
      // Two clicks racing past the lookup: the other one won, same outcome.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        return;
      }
      throw error;
    }

    // The signup is what matters; a mail sender that is down or not
    // configured must not lose it. confirmationSentAt stays null, which is
    // how the unsent ones can be found and sent again later.
    try {
      await this.mailer.sendBetaConfirmation({ to: email, locale });
      await this.prisma.betaSignup.update({
        where: { id: signup.id },
        data: { confirmationSentAt: new Date() },
      });
    } catch (error) {
      this.logger.warn(
        `Beta signup ${signup.id} kept, confirmation not sent: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
