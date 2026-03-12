/**
 * Audio Configuration for Voice Calls
 * 
 * Opus encoding settings for efficient streaming over WebSocket.
 * Mobile sends Opus (compressed), server converts to WAV for Sarvam STT.
 */

export const AUDIO_CONFIG = {
  // Recording settings
  recording: {
    // Opus codec configuration
    encoder: {
      sampleRate: 16000,      // 16kHz - optimal for speech recognition
      channels: 1,            // Mono - sufficient for voice
      bitRate: 24000,         // 24kbps - good quality/size balance
      frameSize: 20,          // 20ms frames - standard for VoIP
    },
    // Adaptive bitrate range (6-128 kbps based on network)
    adaptiveBitrate: {
      min: 6000,              // 6kbps - poor network fallback
      max: 128000,            // 128kbps - excellent network
      target: 24000,          // 24kbps - default
    },
  },
  
  // Playback settings
  playback: {
    sampleRate: 24000,        // Sarvam TTS outputs at 24kHz
    channels: 1,
    bufferSize: 4096,         // Playback buffer size
  },
  
  // Streaming settings
  streaming: {
    chunkSize: 1024,          // Bytes per WebSocket message
    maxLatency: 8000,         // 8s max round-trip before warning
    jitterBuffer: 100,        // 100ms jitter buffer
  },
  
  // Network quality thresholds
  network: {
    excellent: { latency: 150, packetLoss: 0.01 },   // <150ms, <1% loss
    good: { latency: 300, packetLoss: 0.02 },        // <300ms, <2% loss
    fair: { latency: 500, packetLoss: 0.05 },        // <500ms, <5% loss
    poor: { latency: 800, packetLoss: 0.1 },         // <800ms, <10% loss
  },
};

// Audio format types
export type AudioFormat = 'opus' | 'pcm' | 'wav';

export interface AudioChunk {
  data: Uint8Array;
  timestamp: number;
  sequence: number;
  format: AudioFormat;
}

// Recording state
export type RecordingState = 'idle' | 'recording' | 'paused' | 'error';

// Playback state
export type PlaybackState = 'idle' | 'playing' | 'paused' | 'buffering' | 'error';
