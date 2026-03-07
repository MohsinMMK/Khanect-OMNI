import type { AuthError, SupabaseClient } from '@supabase/supabase-js'

type RecoverableAuthClient = Pick<SupabaseClient, 'auth'>
type SessionResponse = Awaited<ReturnType<RecoverableAuthClient['auth']['getSession']>>
type UserResponse = Awaited<ReturnType<RecoverableAuthClient['auth']['getUser']>>
type RefreshSessionResponse = Awaited<ReturnType<RecoverableAuthClient['auth']['refreshSession']>>

function getAuthErrorMessage(error: Pick<AuthError, 'message'> | null | undefined): string {
  return error?.message?.toLowerCase() ?? ''
}

export function isInvalidRefreshTokenError(
  error: Pick<AuthError, 'code' | 'message'> | null | undefined
): boolean {
  const code = error?.code?.toLowerCase()

  if (code === 'refresh_token_not_found') {
    return true
  }

  const message = getAuthErrorMessage(error)
  return message.includes('invalid refresh token') || message.includes('refresh token not found')
}

async function clearLocalSession(client: RecoverableAuthClient): Promise<void> {
  try {
    await client.auth.signOut({ scope: 'local' })
  } catch {
    // Best effort cleanup. The stale refresh token should not keep the UI in an error loop.
  }
}

function toAuthError(error: unknown): Pick<AuthError, 'code' | 'message'> | null {
  if (!error || typeof error !== 'object') {
    return null
  }

  const candidate = error as Partial<AuthError>
  if (typeof candidate.message !== 'string') {
    return null
  }

  return {
    code: candidate.code ?? '',
    message: candidate.message,
  }
}

export async function recoverInvalidRefreshToken<TResponse extends { error: AuthError | null }>(
  client: RecoverableAuthClient,
  operation: () => Promise<TResponse>,
  fallbackResponse: TResponse
): Promise<TResponse> {
  try {
    const result = await operation()

    if (!isInvalidRefreshTokenError(result.error)) {
      return result
    }

    await clearLocalSession(client)

    return fallbackResponse
  } catch (error) {
    if (!isInvalidRefreshTokenError(toAuthError(error))) {
      throw error
    }

    await clearLocalSession(client)

    return fallbackResponse
  }
}

export function withBrowserAuthRecovery<TClient extends RecoverableAuthClient>(client: TClient): TClient {
  const authTarget = client.auth

  const authProxy = new Proxy(authTarget, {
    get(target, prop, receiver) {
      if (prop === 'getSession') {
        return () =>
          recoverInvalidRefreshToken(client, () => target.getSession(), {
            data: { session: null },
            error: null,
          } as unknown as SessionResponse)
      }

      if (prop === 'getUser') {
        return (...args: Parameters<typeof target.getUser>) =>
          recoverInvalidRefreshToken(client, () => target.getUser(...args), {
            data: { user: null },
            error: null,
          } as unknown as UserResponse)
      }

      if (prop === 'refreshSession') {
        return (...args: Parameters<typeof target.refreshSession>) =>
          recoverInvalidRefreshToken(client, () => target.refreshSession(...args), {
            data: { session: null, user: null },
            error: null,
          } as unknown as RefreshSessionResponse)
      }

      const value = Reflect.get(target, prop, receiver)
      return typeof value === 'function' ? value.bind(target) : value
    },
  }) as TClient['auth']

  return new Proxy(client, {
    get(target, prop, receiver) {
      if (prop === 'auth') {
        return authProxy
      }

      const value = Reflect.get(target, prop, receiver)
      return typeof value === 'function' ? value.bind(target) : value
    },
  }) as TClient
}
