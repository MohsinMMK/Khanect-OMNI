type JsonLike = Record<string, unknown> | unknown[] | string | number | boolean | null

const REDACTED_VALUE = '[REDACTED]'
const DEFAULT_MAX_RETRIES = 3
const DEFAULT_BACKOFF_MS = 1500
const DEFAULT_BACKOFF_MULTIPLIER = 2
const DEFAULT_MAX_BACKOFF_MS = 30_000
const DEFAULT_TIMEOUT_MS = 45_000
const MASKED_KEYS = [
  'name',
  'full_name',
  'email',
  'phone',
  'mobile',
  'dob',
  'date_of_birth',
  'address',
  'aadhaar',
  'abha',
  'mrn',
  'patient',
  'diagnosis',
  'notes',
  'token',
  'password',
  'secret',
  'authorization',
]

export interface JobExecutionContext {
  tenantId?: string | null
  actorId?: string | null
  correlationId?: string
  reason?: string
  tags?: Record<string, string>
}

export interface JobAttemptContext {
  attempt: number
  maxAttempts: number
  startedAt: string
}

export interface TriggerJobOptions<TPayload, TResult> {
  jobName: string
  payload: TPayload
  context?: JobExecutionContext
  maxAttempts?: number
  initialBackoffMs?: number
  backoffMultiplier?: number
  maxBackoffMs?: number
  timeoutMs?: number
  execute: (payload: TPayload, attemptContext: JobAttemptContext) => Promise<TResult>
}

export interface JobRunResult<TResult> {
  success: boolean
  attempts: number
  durationMs: number
  result?: TResult
}

export interface JobFailureAlert {
  jobName: string
  message: string
  tenantId?: string | null
  actorId?: string | null
  attempts: number
  reason?: string
  occurredAt: string
  correlationId?: string
}

interface JobRuntimeMetric {
  totalRuns: number
  successfulRuns: number
  failedRuns: number
  consecutiveFailures: number
  averageDurationMs: number
  lastDurationMs: number
  lastRunAt?: string
  lastFailureAt?: string
  lastFailureReason?: string
}

export class JobExecutionError extends Error {
  jobName: string
  attempts: number
  cause: unknown
  context?: JobExecutionContext

  constructor({
    jobName,
    attempts,
    cause,
    context,
  }: {
    jobName: string
    attempts: number
    cause: unknown
    context?: JobExecutionContext
  }) {
    super(`Job "${jobName}" failed after ${attempts} attempt(s).`)
    this.name = 'JobExecutionError'
    this.jobName = jobName
    this.attempts = attempts
    this.cause = cause
    this.context = context
  }
}

const runtimeMetrics = new Map<string, JobRuntimeMetric>()
const alertHandlers = new Set<(alert: JobFailureAlert) => Promise<void> | void>()

function isSensitiveKey(key: string) {
  const normalized = key.toLowerCase().trim()
  return MASKED_KEYS.some(masked => normalized.includes(masked))
}

function sanitizeForLogs(value: JsonLike, depth = 0): JsonLike {
  if (depth > 6) {
    return '[MAX_DEPTH]'
  }

  if (Array.isArray(value)) {
    return value.map(item => sanitizeForLogs(item as JsonLike, depth + 1))
  }

  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {}

    for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
      if (isSensitiveKey(key)) {
        output[key] = REDACTED_VALUE
        continue
      }

      output[key] = sanitizeForLogs(raw as JsonLike, depth + 1)
    }

    return output
  }

  return value
}

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message
  }

  if (typeof error === 'string') {
    return error
  }

  return 'Unknown job error'
}

function toError(error: unknown) {
  if (error instanceof Error) {
    return error
  }

  return new Error(toErrorMessage(error))
}

function nextBackoffMs(attempt: number, initialBackoffMs: number, backoffMultiplier: number, maxBackoffMs: number) {
  const value = Math.round(initialBackoffMs * backoffMultiplier ** (attempt - 1))
  return Math.min(value, maxBackoffMs)
}

function sleep(ms: number) {
  return new Promise<void>(resolve => setTimeout(resolve, ms))
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number) {
  let timeout: NodeJS.Timeout | null = null

  const timeoutPromise = new Promise<never>((_, reject) => {
    timeout = setTimeout(() => {
      reject(new Error(`Job timed out after ${timeoutMs}ms`))
    }, timeoutMs)
  })

  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timeout) {
      clearTimeout(timeout)
    }
  })
}

function readOrCreateMetric(jobName: string): JobRuntimeMetric {
  const metric = runtimeMetrics.get(jobName)

  if (metric) {
    return metric
  }

  const freshMetric: JobRuntimeMetric = {
    totalRuns: 0,
    successfulRuns: 0,
    failedRuns: 0,
    consecutiveFailures: 0,
    averageDurationMs: 0,
    lastDurationMs: 0,
  }

  runtimeMetrics.set(jobName, freshMetric)
  return freshMetric
}

function updateMetric(jobName: string, success: boolean, durationMs: number, failureReason?: string) {
  const metric = readOrCreateMetric(jobName)
  metric.totalRuns += 1
  metric.lastDurationMs = durationMs
  metric.lastRunAt = new Date().toISOString()
  metric.averageDurationMs =
    Math.round(((metric.averageDurationMs * (metric.totalRuns - 1)) + durationMs) / metric.totalRuns)

  if (success) {
    metric.successfulRuns += 1
    metric.consecutiveFailures = 0
    return
  }

  metric.failedRuns += 1
  metric.consecutiveFailures += 1
  metric.lastFailureAt = new Date().toISOString()
  metric.lastFailureReason = failureReason
}

async function captureSentryException({
  jobName,
  attempts,
  error,
  payload,
  context,
}: {
  jobName: string
  attempts: number
  error: Error
  payload: unknown
  context?: JobExecutionContext
}) {
  if (!process.env.SENTRY_DSN) {
    return
  }

  try {
    const sentry = await import('@sentry/nextjs')
    sentry.withScope(scope => {
      scope.setTag('component', 'jobs')
      scope.setTag('job_name', jobName)
      scope.setTag('attempts', String(attempts))

      if (context?.tenantId) {
        scope.setTag('tenant_id', context.tenantId)
      }

      if (context?.correlationId) {
        scope.setTag('correlation_id', context.correlationId)
      }

      if (context?.tags) {
        for (const [key, value] of Object.entries(context.tags)) {
          scope.setTag(`job_${key}`, value)
        }
      }

      scope.setContext('job_context', sanitizeForLogs((context ?? {}) as JsonLike) as Record<string, unknown>)
      scope.setContext('job_payload', {
        payload: sanitizeForLogs(payload as JsonLike),
      })
      sentry.captureException(error)
    })
  } catch {
    // Sentry package is optional in local/dev setups.
  }
}

async function sendWebhookAlert(alert: JobFailureAlert) {
  const webhookUrl = process.env.JOB_FAILURE_WEBHOOK_URL

  if (!webhookUrl) {
    return
  }

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify(alert),
    })
  } catch {
    // Ignore alert transport failures to avoid blocking the primary request path.
  }
}

export function registerJobFailureAlertHandler(handler: (alert: JobFailureAlert) => Promise<void> | void) {
  alertHandlers.add(handler)

  return () => {
    alertHandlers.delete(handler)
  }
}

async function dispatchFailureAlerts(alert: JobFailureAlert) {
  await Promise.allSettled([
    ...[...alertHandlers].map(handler => handler(alert)),
    sendWebhookAlert(alert),
  ])
}

export function getJobRuntimeMetrics() {
  return [...runtimeMetrics.entries()].map(([jobName, metric]) => ({
    jobName,
    ...metric,
  }))
}

export function clearJobRuntimeMetrics() {
  runtimeMetrics.clear()
}

export async function triggerJob<TPayload, TResult>(
  options: TriggerJobOptions<TPayload, TResult>
): Promise<JobRunResult<TResult>> {
  const {
    jobName,
    payload,
    context,
    execute,
    maxAttempts = DEFAULT_MAX_RETRIES,
    initialBackoffMs = DEFAULT_BACKOFF_MS,
    backoffMultiplier = DEFAULT_BACKOFF_MULTIPLIER,
    maxBackoffMs = DEFAULT_MAX_BACKOFF_MS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options

  const startedAt = Date.now()
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const result = await withTimeout(
        execute(payload, {
          attempt,
          maxAttempts,
          startedAt: new Date(startedAt).toISOString(),
        }),
        timeoutMs
      )

      const durationMs = Date.now() - startedAt
      updateMetric(jobName, true, durationMs)

      return {
        success: true,
        attempts: attempt,
        durationMs,
        result,
      }
    } catch (error) {
      lastError = toError(error)

      if (attempt < maxAttempts) {
        const delayMs = nextBackoffMs(attempt, initialBackoffMs, backoffMultiplier, maxBackoffMs)
        await sleep(delayMs)
      }
    }
  }

  const durationMs = Date.now() - startedAt
  const failureMessage = toErrorMessage(lastError)
  updateMetric(jobName, false, durationMs, failureMessage)

  await captureSentryException({
    jobName,
    attempts: maxAttempts,
    error: lastError ?? new Error('Job failed with an unknown error'),
    payload,
    context,
  })

  const failureAlert: JobFailureAlert = {
    jobName,
    message: failureMessage,
    attempts: maxAttempts,
    tenantId: context?.tenantId ?? null,
    actorId: context?.actorId ?? null,
    reason: context?.reason,
    occurredAt: new Date().toISOString(),
    correlationId: context?.correlationId,
  }

  await dispatchFailureAlerts(failureAlert)

  throw new JobExecutionError({
    jobName,
    attempts: maxAttempts,
    cause: lastError ?? new Error('Job failed with an unknown error'),
    context,
  })
}

export function sanitizeJobData<T>(data: T): T {
  return sanitizeForLogs(data as JsonLike) as T
}
