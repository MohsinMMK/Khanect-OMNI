import { ErrorUtils } from 'react-native'

export function setupGlobalErrorHandler() {
  const originalHandler = ErrorUtils.getGlobalHandler()

  ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
    if (__DEV__) {
      console.error('Global error handler:', error, isFatal)
    }
    // TODO: Send to crash reporting service in v0.9
    // sentryCaptureException(error, { level: isFatal ? 'fatal' : 'error' })
    originalHandler(error, isFatal)
  })
}
