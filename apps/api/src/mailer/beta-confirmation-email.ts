import type { EmailContent } from './invitation-email';

// The email someone receives right after leaving their address on the
// landing. It confirms the signup and says what happens next; it promises
// no date, because access opens by small groups.

export type BetaConfirmationLocale = 'fr' | 'en';

const COPY: Record<
  BetaConfirmationLocale,
  { subject: string; greeting: string; body: string[]; signature: string }
> = {
  fr: {
    subject: 'Votre inscription à la bêta de Diaphane',
    greeting: 'Bonjour,',
    body: [
      'Merci, votre adresse est bien inscrite à la bêta privée de Diaphane.',
      'Nous ouvrons l’accès par petits groupes de développeurs et d’agences. Nous vous écrirons à cette adresse quand votre accès sera prêt.',
      'Si vous n’êtes pas à l’origine de cette inscription, vous pouvez ignorer cet email.',
    ],
    signature: 'L’équipe Diaphane',
  },
  en: {
    subject: 'You are on the Diaphane beta list',
    greeting: 'Hello,',
    body: [
      'Thank you, your address is on the Diaphane private beta list.',
      'We are opening access in small groups of developers and agencies. We will write to this address when your access is ready.',
      'If you did not sign up, you can ignore this email.',
    ],
    signature: 'The Diaphane team',
  },
};

export function betaConfirmationEmail(
  locale: BetaConfirmationLocale,
): EmailContent {
  const copy = COPY[locale];
  const text = [
    copy.greeting,
    '',
    ...copy.body.flatMap((line) => [line, '']),
    copy.signature,
  ].join('\n');
  const html = [
    `<p>${copy.greeting}</p>`,
    ...copy.body.map((line) => `<p>${line}</p>`),
    `<p>${copy.signature}</p>`,
  ].join('\n');
  return { subject: copy.subject, text, html };
}
