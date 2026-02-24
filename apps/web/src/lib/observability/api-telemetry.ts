type ApiTelemetryOptions = {
  route: string
  method: string
  captureSentry?: boolean
  tags?: Record<string, string>
}

function toError(error: unknown): Error {
  if (error instanceof Error) return error
  if (typeof error === 'string') return new Error(error)
  return new Error('Unknown API error')
}

async function captureSentryException(error: Error, options: ApiTelemetryOptions, durationMs: number) {
  if (!options.captureSentry || !process.env.SENTRY_DSN) return

  try {
    const sentry = await import('@sentry/nextjs')
    sentry.withScope(scope => {
      scope.setTag('component', 'api')
      scope.setTag('api_route', options.route)
      scope.setTag('api_method', options.method)
      if (options.tags) {
        for (const [key, value] of Object.entries(options.tags)) {
          scope.setTag(`api_${key}`, value)
        }
      }
      scope.setExtra('duration_ms', durationMs)
      sentry.captureException(error)
    })
  } catch {
    // Sentry is optional in local/dev environments.
  }
}

export async function withApiTelemetry<T>(
  options: ApiTelemetryOptions,
  handler: () => Promise<T>
): Promise<T> {
  const startedAt = Date.now()

  try {
    const result = await handler()
    console.info('[api.telemetry]', {
      route: options.route,
      method: options.method,
      durationMs: Date.now() - startedAt,
      ok: true,
    })
    return result
  } catch (error) {
    const normalizedError = toError(error)
    const durationMs = Date.now() - startedAt

    console.error('[api.telemetry]', {
      route: options.route,
      method: options.method,
      durationMs,
      ok: false,
      error: normalizedError.message,
    })

    await captureSentryException(normalizedError, options, durationMs)
    throw error
  }
}

