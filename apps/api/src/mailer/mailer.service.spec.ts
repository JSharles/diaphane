import { ConfigService } from '@nestjs/config';
import { MailerService } from './mailer.service';
import type { EmailClient } from './email-client';

// The mailer writes the invitation and hands it to whatever client it was
// given: no test here, or anywhere, reaches Resend.
describe('MailerService', () => {
  function setup(
    values: Record<string, string> = {
      MAIL_FROM: 'Diaphane <invitations@mail.diaphane.fr>',
    },
  ) {
    const client: jest.Mocked<EmailClient> = {
      send: jest.fn().mockResolvedValue(undefined),
    };
    const config = {
      get: (key: string) => values[key],
    } as unknown as ConfigService;
    return { client, service: new MailerService(client, config) };
  }

  it('sends the invitation from the configured sender, in the project language', async () => {
    const { client, service } = setup();

    await service.sendInvitation({
      to: 'client@example.com',
      projectTitle: 'Site vitrine',
      link: 'https://app.diaphane.fr/fr/invite/abc',
      language: 'fr',
    });

    expect(client.send).toHaveBeenCalledWith({
      from: 'Diaphane <invitations@mail.diaphane.fr>',
      to: 'client@example.com',
      subject: 'Invitation à suivre le projet « Site vitrine »',
      text: expect.stringContaining('https://app.diaphane.fr/fr/invite/abc'),
      html: expect.stringContaining('https://app.diaphane.fr/fr/invite/abc'),
    });
  });

  // Said at the first send rather than at boot, the way the R2 storage is:
  // a developer running the API without a mail sender still gets everything
  // else, and the copy-link button stays.
  it('refuses to send without a configured sender', async () => {
    const { client, service } = setup({});

    await expect(
      service.sendInvitation({
        to: 'client@example.com',
        projectTitle: 'Site vitrine',
        link: 'https://app.diaphane.fr/fr/invite/abc',
        language: 'en',
      }),
    ).rejects.toThrow('MAIL_FROM');
    expect(client.send).not.toHaveBeenCalled();
  });

  it('sends the beta confirmation in the landing language', async () => {
    const { client, service } = setup();

    await service.sendBetaConfirmation({
      to: 'camille@agence.fr',
      locale: 'fr',
    });

    expect(client.send).toHaveBeenCalledWith({
      from: 'Diaphane <invitations@mail.diaphane.fr>',
      to: 'camille@agence.fr',
      subject: 'Votre inscription à la bêta de Diaphane',
      text: expect.any(String),
      html: expect.any(String),
    });
  });

  it('refuses the beta confirmation without a configured sender', async () => {
    const { client, service } = setup({});

    await expect(
      service.sendBetaConfirmation({ to: 'camille@agence.fr', locale: 'en' }),
    ).rejects.toThrow('MAIL_FROM');
    expect(client.send).not.toHaveBeenCalled();
  });

  it('sends the password reset link in the asked language', async () => {
    const { client, service } = setup();
    const link = new URL('http://localhost:3000/en/reset-password?token=abc');

    await service.sendPasswordReset({
      to: 'sophie@cabinet.fr',
      locale: 'en',
      link,
    });

    expect(client.send).toHaveBeenCalledWith({
      from: 'Diaphane <invitations@mail.diaphane.fr>',
      to: 'sophie@cabinet.fr',
      subject: 'Choose a new Diaphane password',
      text: expect.stringContaining(link.toString()),
      html: expect.stringContaining(link.toString()),
    });
  });

  it('refuses the password reset without a configured sender', async () => {
    const { client, service } = setup({});

    await expect(
      service.sendPasswordReset({
        to: 'sophie@cabinet.fr',
        locale: 'fr',
        link: new URL('http://localhost:3000/fr/reset-password?token=abc'),
      }),
    ).rejects.toThrow('MAIL_FROM');
    expect(client.send).not.toHaveBeenCalled();
  });
});
