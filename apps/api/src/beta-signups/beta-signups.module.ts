import { Module } from '@nestjs/common';
import { MailerModule } from '../mailer/mailer.module';
import { BetaSignupsController } from './beta-signups.controller';
import { BetaSignupsService } from './beta-signups.service';

@Module({
  imports: [MailerModule],
  controllers: [BetaSignupsController],
  providers: [BetaSignupsService],
})
export class BetaSignupsModule {}
