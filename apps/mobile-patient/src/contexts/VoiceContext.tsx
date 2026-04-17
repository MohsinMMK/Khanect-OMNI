import { createContext, useContext, useMemo, useCallback, type ReactNode } from 'react';
import { useVoiceStore } from '../stores/voiceStore';
import type { 
  ConnectionState, 
  UISessionState, 
  VoiceError, 
  BookingPayload,
  VoiceAvailabilityState,
} from '../types/voice';
import { 
  useEmergency, 
  EmergencyState, 
  EscalationData,
  EscalationReason 
} from '../hooks/useEmergency';

export type { EmergencyState, EscalationData, EscalationReason };

interface VoiceContextValue {
  // Session info
  sessionId: string | null;
  isReady: boolean;
  isConnected: boolean;
  isReconnecting: boolean;
  isAvailable: boolean;
  availability: VoiceAvailabilityState;

  // States
  connectionState: ConnectionState;
  sessionState: UISessionState;
  error: VoiceError | null;

  // Session data
  language: string | null;
  turnCount: number;
  emergencyFlag: boolean;

  // LiveKit-specific
  transcript: string;
  booking: BookingPayload | null;

  // Reconnection info
  reconnectionAttempt: number;
  maxReconnectionAttempts: number;

  // Emergency state
  emergencyState: EmergencyState;
  escalationData: EscalationData | null;
  emergencyProgress: number;

  // Emergency actions
  handleEmergencyLongPressStart: () => void;
  handleEmergencyLongPressEnd: () => void;
  resetEmergency: () => void;
  handleEscalationMessage: (data: EscalationData) => void;

  // Actions
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

interface VoiceProviderProps {
  children: ReactNode;
  // These functions are provided by useVoiceRoom
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
  isConnected: boolean;
  error: Error | null;
  isAvailable: boolean;
  availability: VoiceAvailabilityState;
  transcript: string;
  booking: BookingPayload | null;
}

export function VoiceProvider({
  children,
  connect,
  disconnect,
  reconnect,
  isConnected,
  isAvailable,
  availability,
  transcript,
  booking,
}: VoiceProviderProps) {
  const {
    sessionId,
    connectionState,
    sessionState,
    error,
    session,
    reconnection,
  } = useVoiceStore();

  // Emergency state management
  const {
    emergencyState,
    escalationData,
    progress: emergencyProgress,
    handleLongPressStart,
    handleLongPressEnd,
    handleEscalationMessage,
    resetEmergency,
  } = useEmergency();

  const isReady = connectionState === 'ready';
  const isActuallyConnected = isConnected || connectionState === 'connected' || connectionState === 'ready';

  // Disconnect with emergency cleanup
  const disconnectWithCleanup = useCallback(() => {
    disconnect();
    resetEmergency();
  }, [disconnect, resetEmergency]);

  const value = useMemo(
    () => ({
      sessionId,
      isReady,
      isConnected: isActuallyConnected,
      isReconnecting: reconnection.isReconnecting,
      isAvailable,
      availability,
      connectionState,
      sessionState,
      error,
      language: session.language,
      turnCount: session.turnCount,
      emergencyFlag: session.emergencyFlag,
      transcript,
      booking,
      reconnectionAttempt: reconnection.attempt,
      maxReconnectionAttempts: reconnection.maxAttempts,
      // Emergency state
      emergencyState,
      escalationData,
      emergencyProgress,
      // Emergency actions
      handleEmergencyLongPressStart: handleLongPressStart,
      handleEmergencyLongPressEnd: handleLongPressEnd,
      resetEmergency,
      handleEscalationMessage,
      // Actions
      connect,
      disconnect: disconnectWithCleanup,
      reconnect,
    }),
    [
      sessionId,
      isReady,
      isActuallyConnected,
      reconnection.isReconnecting,
      isAvailable,
      availability,
      connectionState,
      sessionState,
      error,
      session.language,
      session.turnCount,
      session.emergencyFlag,
      transcript,
      booking,
      reconnection.attempt,
      reconnection.maxAttempts,
      emergencyState,
      escalationData,
      emergencyProgress,
      handleLongPressStart,
      handleLongPressEnd,
      resetEmergency,
      handleEscalationMessage,
      connect,
      disconnectWithCleanup,
      reconnect,
    ]
  );

  return (
    <VoiceContext.Provider value={value}>
      {children}
    </VoiceContext.Provider>
  );
}

export function useVoice(): VoiceContextValue {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error('useVoice must be used within a VoiceProvider');
  }
  return context;
}

// Hook for components that only need to check if voice is available
export function useVoiceAvailable(): boolean {
  const context = useContext(VoiceContext);
  return context?.isAvailable ?? false;
}

// Hook to get full availability state including handoff info
export function useVoiceAvailability(): VoiceAvailabilityState | null {
  const context = useContext(VoiceContext);
  return context?.availability ?? null;
}
