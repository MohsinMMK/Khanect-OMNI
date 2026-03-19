export type VoiceEventType = 
  | 'started' 
  | 'ended' 
  | 'escalated' 
  | 'booking_confirmed' 
  | 'error';

export interface VoiceSessionEvent {
  sessionId: string;
  eventType: VoiceEventType;
  timestamp: string;
  durationMs?: number;
  language?: string;
  errorType?: string;
  metadata?: Record<string, unknown>;
}

export interface VoiceAnalytics {
  trackSessionStart(language: string): void;
  trackSessionEnd(durationMs: number, outcome: 'success' | 'escalated' | 'error'): void;
  trackEscalation(reason: string): void;
  trackBookingConfirmed(): void;
  trackError(errorType: string, errorMessage: string): void;
}
