export interface ParsedError {
  code: string
  message: string
  retryable: boolean
  correlationId?: string
}

export class MobileApiError extends Error {
  code: string
  retryable: boolean
  correlationId?: string

  constructor(parsed: ParsedError) {
    super(parsed.message)
    this.code = parsed.code
    this.retryable = parsed.retryable
    this.correlationId = parsed.correlationId
    this.name = 'MobileApiError'
  }
}

export function parseMobileError(err: unknown): ParsedError {
  if (typeof err !== 'object' || err === null) {
    return { code: 'UNKNOWN', message: String(err), retryable: false }
  }
  const e = err as Record<string, unknown>

  // Unified envelope: { error: { code, message, retryable, correlation_id } }
  if (e.error && typeof e.error === 'object') {
    const ue = e.error as Record<string, unknown>
    return {
      code: String(ue.code ?? 'UNKNOWN'),
      message: String(ue.message ?? ''),
      retryable: Boolean(ue.retryable),
      correlationId: ue.correlation_id ? String(ue.correlation_id) : undefined,
    }
  }

  // Legacy Encore: { code, message }
  if (e.code && typeof e.code === 'string') {
    return {
      code: e.code,
      message: String(e.message ?? ''),
      retryable: false,
    }
  }

  // Legacy agent: { error: string, message: string }
  if (e.error && typeof e.error === 'string') {
    return {
      code: 'AGENT_ERROR',
      message: String(e.message ?? e.error),
      retryable: false,
    }
  }

  return { code: 'UNKNOWN', message: JSON.stringify(err), retryable: false }
}
