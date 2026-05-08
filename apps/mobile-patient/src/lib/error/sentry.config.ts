let Sentry: any = null;

try {
  Sentry = require('@sentry/react-native');
} catch {
  // Sentry not installed
}

const SENTRY_DSN = process.env.SENTRY_DSN || '';

export function initSentry() {
  if (!SENTRY_DSN) {
    if (__DEV__) {
      console.warn('Sentry DSN not configured — crash reporting disabled');
    }
    return;
  }

  if (!Sentry) {
    if (__DEV__) {
      console.warn('@sentry/react-native not installed — crash reporting disabled');
    }
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    beforeSend(event: any) {
      // Scrub PHI/PII before sending
      if (event.exception) {
        event.exception.values?.forEach((value: any) => {
          value.stacktrace?.frames?.forEach((frame: any) => {
            frame.vars = undefined;
          });
        });
      }
      // Remove user context if it contains identifiers
      if (event.user) {
        delete event.user.email;
        delete event.user.phone;
        delete event.user.id;
        delete event.user.username;
      }
      // Remove request body if present
      if (event.request?.data) {
        event.request.data = '[REDACTED]';
      }
      // Remove extra context that might contain PHI
      if (event.extra) {
        event.extra = {};
      }
      // Remove breadcrumbs that might contain API responses with PHI
      if (event.breadcrumbs) {
        event.breadcrumbs = event.breadcrumbs.filter((b: any) => {
          if (b.category === 'xhr' || b.category === 'fetch') {
            b.data = undefined;
          }
          return true;
        });
      }
      return event;
    },
  });
}

export function captureException(error: Error, context?: Record<string, unknown>) {
  if (!SENTRY_DSN || !Sentry) return;
  Sentry.captureException(error, { extra: context });
}
