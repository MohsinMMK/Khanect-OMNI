import { voiceAnalytics } from '../analytics/voice';

export enum VoiceErrorType {
  CONNECTION_FAILED = 'CONNECTION_FAILED',
  TOKEN_REFRESH_FAILED = 'TOKEN_REFRESH_FAILED',
  STT_ERROR = 'STT_ERROR',
  TTS_ERROR = 'TTS_ERROR',
  SESSION_TIMEOUT = 'SESSION_TIMEOUT',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class VoiceError extends Error {
  constructor(
    public type: VoiceErrorType,
    message: string,
    public sessionId?: string,
    public originalError?: Error,
  ) {
    super(message);
    this.name = 'VoiceError';
  }
}

export function reportVoiceError(error: VoiceError): void {
  // Log to console in development
  if (__DEV__) {
    console.error('[VoiceError]', error.type, error.message, error.originalError);
  }

  // Report to analytics
  voiceAnalytics.trackError(error.type, error.message);

  // Could be extended to report to Sentry here
}

export function createVoiceError(
  type: VoiceErrorType,
  message: string,
  originalError?: Error,
  sessionId?: string,
): VoiceError {
  return new VoiceError(type, message, sessionId, originalError);
}
