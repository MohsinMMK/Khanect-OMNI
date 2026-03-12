/**
 * Voice-related types for in-app voice interactions
 */

// WebSocket message types
export type VoiceMessageType =
  | 'audio_chunk'
  | 'transcript'
  | 'response'
  | 'error'
  | 'ping'
  | 'pong'
  | 'state_change'
  | 'emergency';

// Voice session states (matches backend state machine)
export type SessionState =
  | 'connecting'
  | 'authenticating'
  | 'language_detecting'
  | 'listening'
  | 'processing'
  | 'responding'
  | 'completed'
  | 'disconnected'
  | 'error';

// Connection state for UI
export type ConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'authenticating'
  | 'ready';

// UI-facing session state
export type UISessionState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'responding'
  | 'error';

// WebSocket message structure
export interface VoiceMessage {
  type: VoiceMessageType;
  payload: unknown;
  timestamp: number;
  session_id: string;
}

// Audio chunk payload
export interface AudioChunkPayload {
  data: string; // Base64 encoded audio
  format: 'opus' | 'pcm';
  sampleRate: number;
}

// Transcript payload
export interface TranscriptPayload {
  text: string;
  isFinal: boolean;
  confidence: number;
  language?: string;
}

// Response payload (TTS audio)
export interface ResponsePayload {
  audio: string; // Base64 encoded audio
  text: string;
  format: 'wav' | 'pcm';
}

// State change payload
export interface StateChangePayload {
  previousState: SessionState;
  newState: SessionState;
  reason?: string;
}

// Error payload
export interface ErrorPayload {
  code: string;
  message: string;
  recoverable: boolean;
}

// Emergency payload
export interface EmergencyPayload {
  reason: string;
  hospitalPhone?: string;
  hospitalAddress?: string;
}

// Connection configuration
export interface VoiceConnectionConfig {
  baseUrl: string;
  reconnectAttempts: number;
  reconnectInterval: number; // milliseconds
  heartbeatInterval: number; // milliseconds
  connectionTimeout: number; // milliseconds
}

// Default configuration
export const defaultVoiceConfig: VoiceConnectionConfig = {
  baseUrl: process.env.EXPO_PUBLIC_VOICE_URL || 'wss://api.khanect.com',
  reconnectAttempts: 6, // Will try for ~60s with exponential backoff
  reconnectInterval: 1000,
  heartbeatInterval: 5000,
  connectionTimeout: 30000,
};

// Conversation turn
export interface Turn {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

// Voice session info
export interface VoiceSession {
  sessionId: string | null;
  language: string | null;
  turnCount: number;
  tokenCount: number;
  emergencyFlag: boolean;
  bookingId: string | null;
}

// Voice error
export interface VoiceError {
  code: string;
  message: string;
  timestamp: number;
}

// Reconnection state
export interface ReconnectionState {
  attempt: number;
  maxAttempts: number;
  nextRetryIn: number; // milliseconds
  isReconnecting: boolean;
}
