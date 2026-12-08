import { BetaSignupsController } from './beta-signups.controller';
import type { BetaSignupsService } from './beta-signups.service';

describe('BetaSignupsController', () => {
  it('hands the form to the service and answers nothing', async () => {
    const service = { signUp: jest.fn().mockResolvedValue(undefined) };
    const controller = new BetaSignupsController(
      service as unknown as BetaSignupsService,
    );

    await expect(
      controller.create({ email: 'camille@agence.fr', locale: 'fr' }),
    ).resolves.toBeUndefined();
    expect(service.signUp).toHaveBeenCalledWith({
      email: 'camille@agence.fr',
      locale: 'fr',
    });
  });
});
