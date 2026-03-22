import { VoiceAnalytics, VoiceSessionEvent, VoiceEventType } from './types';

class VoiceAnalyticsImpl implements VoiceAnalytics {
  private sessionId: string | null = null;
  private sessionStartTime: number | null = null;

  trackSessionStart(language: string): void {
    this.sessionId = generateSessionId();
    this.sessionStartTime = Date.now();

    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'started',
      timestamp: new Date().toISOString(),
      language,
    });
  }

  trackSessionEnd(durationMs: number, outcome: 'success' | 'escalated' | 'error'): void {
    if (!this.sessionId) return;

    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'ended',
      timestamp: new Date().toISOString(),
      durationMs,
      metadata: { outcome },
    });

    // Clear session
    this.sessionId = null;
    this.sessionStartTime = null;
  }

  trackEscalation(reason: string): void {
    if (!this.sessionId) return;

    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'escalated',
      timestamp: new Date().toISOString(),
      metadata: { reason },
    });
  }

  trackBookingConfirmed(): void {
    if (!this.sessionId) return;

    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'booking_confirmed',
      timestamp: new Date().toISOString(),
    });
  }

  trackError(errorType: string, errorMessage: string): void {
    if (!this.sessionId) return;

    this.sendEvent({
      sessionId: this.sessionId,
      eventType: 'error',
      timestamp: new Date().toISOString(),
      errorType,
      metadata: { message: errorMessage },
    });
  }

  trackEvent(eventName: string, metadata?: Record<string, unknown>): void {
    this.sendEvent({
      sessionId: this.sessionId || 'anonymous',
      eventType: eventName as VoiceEventType,
      timestamp: new Date().toISOString(),
      metadata,
    });
  }

  private async sendEvent(event: VoiceSessionEvent): Promise<void> {
    try {
      await fetch('/api/analytics/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
    } catch {
      // Fail silently - analytics should not break functionality
    }
  }
}

function generateSessionId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export const voiceAnalytics = new VoiceAnalyticsImpl();
