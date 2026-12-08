/**
 * Notices the login page can show after another auth step. The URL carries only a key, and
 * the page renders fixed copy, so no text from a link ever appears on the sign-in screen.
 */
export const LOGIN_NOTICES = {
  "check-email": {
    title: "Check your email",
    description: "Check your email to confirm your account, then sign in.",
  },
  "password-updated": {
    title: "Password updated",
    description: "Sign in with your new password.",
  },
} as const;

export type LoginNotice = keyof typeof LOGIN_NOTICES;

export interface LoginSearch {
  notice?: LoginNotice;
}

function isLoginNotice(value: unknown): value is LoginNotice {
  return typeof value === "string" && Object.hasOwn(LOGIN_NOTICES, value);
}

/** `validateSearch` for `/login`: keeps a known notice key and drops everything else. */
export function parseLoginSearch(search: Record<string, unknown>): LoginSearch {
  return isLoginNotice(search.notice) ? { notice: search.notice } : {};
}
