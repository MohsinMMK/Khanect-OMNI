interface RecoverySessionTokens {
  access_token: string;
  refresh_token: string;
}

interface RecoverySessionError {
  message: string;
}

export interface RecoverySessionClient {
  setSession(
    tokens: RecoverySessionTokens,
  ): Promise<{ error: RecoverySessionError | null }>;
}

export type PasswordRecoveryResult =
  | { ok: true }
  | { ok: false; message: string };

const INVALID_LINK_MESSAGE =
  'This password reset link is invalid or expired. Request a new link and try again.';

function getRecoveryParameters(url: string): URLSearchParams | null {
  try {
    const parsedUrl = new URL(url);
    const parameters = new URLSearchParams(parsedUrl.search);
    const fragment = parsedUrl.hash.startsWith('#')
      ? parsedUrl.hash.slice(1)
      : parsedUrl.hash;

    new URLSearchParams(fragment).forEach((value, key) => {
      parameters.set(key, value);
    });

    return parameters;
  } catch {
    return null;
  }
}

export function parsePasswordRecoveryUrl(
  url: string,
): RecoverySessionTokens | null {
  const parameters = getRecoveryParameters(url);
  if (!parameters || parameters.get('type') !== 'recovery') {
    return null;
  }

  if (parameters.has('error') || parameters.has('error_code')) {
    return null;
  }

  const accessToken = parameters.get('access_token');
  const refreshToken = parameters.get('refresh_token');
  if (!accessToken || !refreshToken) {
    return null;
  }

  return {
    access_token: accessToken,
    refresh_token: refreshToken,
  };
}

export async function establishPasswordRecoverySession(
  url: string,
  client: RecoverySessionClient,
): Promise<PasswordRecoveryResult> {
  const tokens = parsePasswordRecoveryUrl(url);
  if (!tokens) {
    return { ok: false, message: INVALID_LINK_MESSAGE };
  }

  try {
    const { error } = await client.setSession(tokens);
    if (error) {
      return { ok: false, message: INVALID_LINK_MESSAGE };
    }

    return { ok: true };
  } catch {
    return { ok: false, message: INVALID_LINK_MESSAGE };
  }
}
