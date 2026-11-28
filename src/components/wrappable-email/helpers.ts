/**
 * Splits an email at the places where a line may break: after "@" and before each dot
 * ("ana.ruiz@mail.example" → ["ana", ".ruiz@", "mail", ".example"]).
 * No lookbehind in the pattern: Safari before 16.4 cannot parse it.
 */
export const splitEmailForWrap = (email: string): string[] =>
  email.replace(/@/g, '@\n').replace(/\./g, '\n.').split('\n').filter(Boolean);
