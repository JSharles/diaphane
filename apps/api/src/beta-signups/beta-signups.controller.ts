import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { SensitiveRateLimit } from '../rate-limit/sensitive-rate-limit.decorator';
import { BetaSignupsService } from './beta-signups.service';
import { CreateBetaSignupDto } from './dto/create-beta-signup.dto';

// Public: the landing's beta form posts here without an account.
@Controller('beta-signups')
export class BetaSignupsController {
  constructor(private readonly service: BetaSignupsService) {}

  @Post()
  @HttpCode(204)
  @SensitiveRateLimit()
  async create(@Body() dto: CreateBetaSignupDto): Promise<void> {
    await this.service.signUp(dto);
  }
}
