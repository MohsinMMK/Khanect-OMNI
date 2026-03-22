import { create } from 'zustand';
import type {
  ConnectionState,
  UISessionState,
  VoiceSession,
  VoiceError,
  ReconnectionState,
  VoiceAvailabilityState,
} from '../types/voice';

interface VoiceState {
  // Connection
  sessionId: string | null;
  connectionState: ConnectionState;
  sessionState: UISessionState;
  error: VoiceError | null;
  lastActivity: number;

  // Reconnection
  reconnection: ReconnectionState;

  // Session info
  session: VoiceSession;

  // Availability
  availability: VoiceAvailabilityState;

  // Actions
  setSessionId: (sessionId: string | null) => void;
  setConnectionState: (state: ConnectionState) => void;
  setSessionState: (state: UISessionState) => void;
  setError: (error: VoiceError | null) => void;
  updateActivity: () => void;

  // Reconnection actions
  startReconnecting: () => void;
  incrementReconnectionAttempt: () => void;
  resetReconnection: () => void;
  setNextRetryIn: (ms: number) => void;

  // Session actions
  setLanguage: (language: string) => void;
  setEmergencyFlag: (flag: boolean) => void;
  setBookingId: (bookingId: string | null) => void;
  incrementTurnCount: () => void;
  updateTokenCount: (count: number) => void;

  // Availability actions
  setAvailability: (availability: VoiceAvailabilityState) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  sessionId: null,
  connectionState: 'disconnected' as ConnectionState,
  sessionState: 'idle' as UISessionState,
  error: null,
  lastActivity: Date.now(),
  reconnection: {
    attempt: 0,
    maxAttempts: 3,
    nextRetryIn: 0,
    isReconnecting: false,
  },
  session: {
    sessionId: null,
    language: null,
    turnCount: 0,
    tokenCount: 0,
    emergencyFlag: false,
    bookingId: null,
  },
  availability: {
    isAvailable: true,
    code: null,
    message: '',
    retryable: true,
    handoffRequired: false,
  } as VoiceAvailabilityState,
};

export const useVoiceStore = create<VoiceState>((set, get) => ({
  ...initialState,

  // Connection actions
  setSessionId: (sessionId) => set({ sessionId }),

  setConnectionState: (connectionState) => {
    const prevState = get().connectionState;
    set({ connectionState });

    // Update session state based on connection state
    if (connectionState === 'ready') {
      set({ sessionState: 'listening' });
    } else if (connectionState === 'disconnected' && prevState !== 'disconnected') {
      set({ sessionState: 'idle' });
    }
  },

  setSessionState: (sessionState) => set({ sessionState }),

  setError: (error) => set({ error }),

  updateActivity: () => set({ lastActivity: Date.now() }),

  // Reconnection actions
  startReconnecting: () =>
    set((state) => ({
      reconnection: {
        ...state.reconnection,
        isReconnecting: true,
        attempt: 0,
      },
    })),

  incrementReconnectionAttempt: () =>
    set((state) => ({
      reconnection: {
        ...state.reconnection,
        attempt: state.reconnection.attempt + 1,
      },
    })),

  resetReconnection: () =>
    set((state) => ({
      reconnection: {
        ...state.reconnection,
        attempt: 0,
        isReconnecting: false,
        nextRetryIn: 0,
      },
    })),

  setNextRetryIn: (ms) =>
    set((state) => ({
      reconnection: {
        ...state.reconnection,
        nextRetryIn: ms,
      },
    })),

  // Session actions
  setLanguage: (language) =>
    set((state) => ({
      session: { ...state.session, language },
    })),

  setEmergencyFlag: (emergencyFlag) =>
    set((state) => ({
      session: { ...state.session, emergencyFlag },
    })),

  setBookingId: (bookingId) =>
    set((state) => ({
      session: { ...state.session, bookingId },
    })),

  incrementTurnCount: () =>
    set((state) => ({
      session: {
        ...state.session,
        turnCount: state.session.turnCount + 1,
      },
    })),

  updateTokenCount: (tokenCount) =>
    set((state) => ({
      session: { ...state.session, tokenCount },
    })),

  // Availability actions
  setAvailability: (availability) =>
    set({
      availability,
    }),

  // Reset
  reset: () => set(initialState),
}));
