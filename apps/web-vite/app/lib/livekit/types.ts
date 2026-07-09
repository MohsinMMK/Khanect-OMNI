/**
 * LiveKit types for voice interactions.
 */

export type VoiceCallStatus =
  | "idle"
  | "requesting-permission"
  | "connecting"
  | "connected"
  | "reconnecting"
  | "disconnected"
  | "error";

export type AgentStatus = "connecting" | "listening" | "thinking" | "speaking" | "ended";

export interface VoiceCallState {
  status: VoiceCallStatus;
  agentStatus: AgentStatus;
  roomName: string | null;
  participantIdentity: string | null;
  error: string | null;
  muted: boolean;
}

export interface LiveKitTokenResponse {
  token: string;
  wsUrl: string;
  roomName: string;
  sessionId: string;
  participantIdentity: string;
  expiresAt?: string;
}
