import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { SensitiveRateLimit } from '../rate-limit/sensitive-rate-limit.decorator';
import { ConfirmPasswordResetDto } from './dto/confirm-password-reset.dto';
import { RequestPasswordResetDto } from './dto/request-password-reset.dto';
import { PasswordResetService } from './password-reset.service';

// Public, both routes: the person cannot sign in, that is the point. Both are
// rate-limited like the login, since guessing pays on each.
@Controller('auth/password-reset')
export class PasswordResetController {
  constructor(private readonly service: PasswordResetService) {}

  @Post()
  @HttpCode(204)
  @SensitiveRateLimit()
  async request(@Body() dto: RequestPasswordResetDto): Promise<void> {
    await this.service.request(dto);
  }

  @Post('confirm')
  @HttpCode(204)
  @SensitiveRateLimit()
  async confirm(@Body() dto: ConfirmPasswordResetDto): Promise<void> {
    await this.service.confirm(dto);
  }
}
