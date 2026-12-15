import { passwordResetEmail } from './password-reset-email';

describe('passwordResetEmail', () => {
  const link = new URL('http://localhost:3000/fr/reset-password?token=abc');

  it('writes the link, how long it lasts, and that ignoring it is safe', () => {
    const email = passwordResetEmail({ locale: 'fr', link });

    expect(email.subject).toBe('Choisir un nouveau mot de passe Diaphane');
    expect(email.text).toContain(link.toString());
    expect(email.text).toContain('une heure');
    expect(email.html).toContain(`href="${link.toString()}"`);
    expect(email.text).toContain('ignorez cet email');
  });

  it('writes English for an English reader', () => {
    const email = passwordResetEmail({ locale: 'en', link });

    expect(email.subject).toBe('Choose a new Diaphane password');
    expect(email.text).toContain('one hour');
  });
});
