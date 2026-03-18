/**
 * Audio Configuration for Voice Calls
 *
 * LiveKit handles codec negotiation and WebRTC transport.
 * This config covers application-level audio settings.
 */

export const AUDIO_CONFIG = {
  // LiveKit audio capture options
  capture: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
  },

  // Session limits
  session: {
    maxDurationMs: 10 * 60 * 1000, // 10 minutes max
    inactivityTimeoutMs: 60 * 1000, // 1 minute silence before warning
  },
};

// Recording state
export type RecordingState = 'idle' | 'recording' | 'paused' | 'error';
