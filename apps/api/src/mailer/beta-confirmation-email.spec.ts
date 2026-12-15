import { betaConfirmationEmail } from './beta-confirmation-email';

describe('betaConfirmationEmail', () => {
  it('confirms the signup in French without promising a date', () => {
    const email = betaConfirmationEmail('fr');

    expect(email.subject).toBe('Votre inscription à la bêta de Diaphane');
    expect(email.text).toContain('bien inscrite à la bêta privée');
    expect(email.html).toContain('<p>Bonjour,</p>');
  });

  it('writes the same email in English', () => {
    const email = betaConfirmationEmail('en');

    expect(email.subject).toBe('You are on the Diaphane beta list');
    expect(email.text).toContain('private beta list');
  });
});
