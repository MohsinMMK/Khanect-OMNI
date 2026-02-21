import * as Sentry from '@sentry/nextjs'

const REDACTED = '[REDACTED]'
const SENSITIVE_KEYWORDS = [
  'name',
  'email',
  'phone',
  'mobile',
  'dob',
  'date_of_birth',
  'aadhaar',
  'abha',
  'mrn',
  'patient',
  'diagnosis',
  'address',
  'password',
  'token',
  'authorization',
]

function shouldMaskKey(value: string) {
  const normalized = value.toLowerCase()
  return SENSITIVE_KEYWORDS.some(keyword => normalized.includes(keyword))
}

function sanitize<T>(value: T, depth = 0): T {
  if (depth > 5) {
    return '[MAX_DEPTH]' as T
  }

  if (Array.isArray(value)) {
    return value.map(item => sanitize(item, depth + 1)) as T
  }

  if (value && typeof value === 'object') {
    const output: Record<string, unknown> = {}

    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      output[key] = shouldMaskKey(key) ? REDACTED : sanitize(child, depth + 1)
    }

    return output as T
  }

  return value
}

Sentry.init({
  dsn: process.env.SENTRY_DSN || undefined,
  tracesSampleRate: 0.2,
  replaysOnErrorSampleRate: 0.05,
  replaysSessionSampleRate: 0,
  sendDefaultPii: false,
  enabled: Boolean(process.env.SENTRY_DSN),
  beforeSend(event: Sentry.ErrorEvent) {
    return sanitize(event)
  },
})
