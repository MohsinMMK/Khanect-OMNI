/**
 * Voice-related types for in-app voice interactions via LiveKit
 */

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

// Response from POST /api/ai/voice/token
export interface VoiceTokenResponse {
  token: string;
  url: string;
  room_name: string;
  session_id: string;
}

// Data channel message types from the agent
export type DataMessageType =
  | 'transcript'
  | 'state_change'
  | 'error'
  | 'emergency'
  | 'booking';

// Data channel message structure
export interface DataMessage {
  type: DataMessageType;
  payload: unknown;
  timestamp: number;
}

// Transcript payload (received via data channel)
export interface TranscriptPayload {
  text: string;
  isFinal: boolean;
  role: 'user' | 'assistant';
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

// Booking confirmation payload
export interface BookingPayload {
  bookingId: string;
  doctorName: string;
  department: string;
  dateTime: string;
  location?: string;
}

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
