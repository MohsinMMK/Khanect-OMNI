export type VoiceEventType = 
  | 'started' 
  | 'ended' 
  | 'escalated' 
  | 'booking_confirmed' 
  | 'error'
  | 'livekit_initialized'
  | 'livekit_init_error'
  | 'voice_connect_start'
  | 'voice_connected'
  | 'voice_disconnected'
  | 'voice_reconnecting'
  | 'voice_reconnected'
  | 'voice_connect_error'
  | 'voice_max_reconnect_reached'
  | 'voice_reconnect_scheduled'
  | 'voice_error'
  | 'voice_retry_attempt'
  | 'voice_disconnect'
  | 'voice_manual_reconnect'
  | 'emergency_detected'
  | 'booking_received'
  | 'booking_confirmed'
  | 'booking_cancelled'
  | 'handoff_to_reception'
  | 'data_message_parse_error';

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
  trackEvent(eventName: string, metadata?: Record<string, unknown>): void;
}
