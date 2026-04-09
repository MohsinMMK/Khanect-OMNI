import type { Session } from "@supabase/supabase-js";
import type { TenantSession } from "@khanect/data-layer";

type AuthenticatedHomePath = "/dashboard" | "/platform";

interface SessionPollingClient {
  auth: {
    getSession: () => Promise<{
      data: { session: Session | null };
      error: Error | null;
    }>;
  };
}

interface WaitForBrowserAuthSessionOptions {
  attempts?: number;
  delayMs?: number;
}

function sleep(delayMs: number) {
  if (delayMs <= 0) {
    return Promise.resolve();
  }

  return new Promise((resolve) => window.setTimeout(resolve, delayMs));
}

export function getAuthenticatedHomePath(
  profile: Pick<TenantSession["profile"], "isSuperAdmin"> | null,
): AuthenticatedHomePath | null {
  if (!profile) {
    return null;
  }

  return profile.isSuperAdmin ? "/platform" : "/dashboard";
}

export async function waitForBrowserAuthSession(
  client: SessionPollingClient,
  options: WaitForBrowserAuthSessionOptions = {},
): Promise<Session | null> {
  const attempts = options.attempts ?? 5;
  const delayMs = options.delayMs ?? 50;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const {
      data: { session },
      error,
    } = await client.auth.getSession();

    if (session?.access_token) {
      return session;
    }

    if (error) {
      lastError = error;
    }

    if (attempt < attempts - 1) {
      await sleep(delayMs);
    }
  }

  if (lastError) {
    throw lastError;
  }

  return null;
}
