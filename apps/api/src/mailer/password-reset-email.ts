import type { EmailContent } from './invitation-email';

// The email that carries the link to choose a new password. It says how long
// the link lasts and that ignoring it changes nothing.

export type PasswordResetLocale = 'fr' | 'en';

const COPY: Record<
  PasswordResetLocale,
  {
    subject: string;
    greeting: string;
    intro: string;
    action: string;
    outro: string[];
    signature: string;
  }
> = {
  fr: {
    subject: 'Choisir un nouveau mot de passe Diaphane',
    greeting: 'Bonjour,',
    intro:
      'Vous avez demandé à choisir un nouveau mot de passe pour votre compte Diaphane.',
    action: 'Choisir un nouveau mot de passe',
    outro: [
      'Ce lien est valable une heure et ne sert qu’une fois.',
      'Si vous n’êtes pas à l’origine de cette demande, ignorez cet email : votre mot de passe ne change pas.',
    ],
    signature: 'L’équipe Diaphane',
  },
  en: {
    subject: 'Choose a new Diaphane password',
    greeting: 'Hello,',
    intro: 'You asked to choose a new password for your Diaphane account.',
    action: 'Choose a new password',
    outro: [
      'This link works for one hour, once.',
      'If you did not ask for this, ignore this email: your password does not change.',
    ],
    signature: 'The Diaphane team',
  },
};

export function passwordResetEmail(input: {
  locale: PasswordResetLocale;
  link: URL;
}): EmailContent {
  const copy = COPY[input.locale];
  const href = input.link.toString();
  const text = [
    copy.greeting,
    '',
    copy.intro,
    '',
    `${copy.action} : ${href}`,
    '',
    ...copy.outro.flatMap((line) => [line, '']),
    copy.signature,
  ].join('\n');
  const html = [
    `<p>${copy.greeting}</p>`,
    `<p>${copy.intro}</p>`,
    `<p><a href="${href}">${copy.action}</a></p>`,
    ...copy.outro.map((line) => `<p>${line}</p>`),
    `<p>${copy.signature}</p>`,
  ].join('\n');
  return { subject: copy.subject, text, html };
}
