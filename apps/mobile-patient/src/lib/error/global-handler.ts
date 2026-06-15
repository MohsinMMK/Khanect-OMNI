import { ErrorUtils } from 'react-native'
import { captureException } from './sentry.config'

export function setupGlobalErrorHandler() {
  if (!ErrorUtils?.getGlobalHandler || !ErrorUtils?.setGlobalHandler) {
    return
  }

  const originalHandler = ErrorUtils.getGlobalHandler()

  ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
    if (__DEV__) {
      console.error('Global error handler:', error, isFatal)
    }
    captureException(error, { isFatal })
    originalHandler(error, isFatal)
  })
}
