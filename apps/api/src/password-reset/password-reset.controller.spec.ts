import { PasswordResetController } from './password-reset.controller';
import type { PasswordResetService } from './password-reset.service';

describe('PasswordResetController', () => {
  const service = {
    request: jest.fn().mockResolvedValue(undefined),
    confirm: jest.fn().mockResolvedValue(undefined),
  };
  const controller = new PasswordResetController(
    service as unknown as PasswordResetService,
  );

  it('hands a request to the service and answers nothing', async () => {
    await expect(
      controller.request({ email: 'sophie@cabinet.fr', locale: 'fr' }),
    ).resolves.toBeUndefined();
    expect(service.request).toHaveBeenCalledWith({
      email: 'sophie@cabinet.fr',
      locale: 'fr',
    });
  });

  it('hands a new password to the service and answers nothing', async () => {
    await expect(
      controller.confirm({ token: 'abc', password: 'a-new-password' }),
    ).resolves.toBeUndefined();
    expect(service.confirm).toHaveBeenCalledWith({
      token: 'abc',
      password: 'a-new-password',
    });
  });
});
