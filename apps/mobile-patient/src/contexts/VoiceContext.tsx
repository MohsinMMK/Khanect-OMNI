import React, { createContext, useContext, useCallback, useMemo } from 'react';
import { useVoiceStore } from '../stores/voiceStore';
import type { ConnectionState, UISessionState, VoiceError } from '../types/voice';

interface VoiceContextValue {
  // Session info
  sessionId: string | null;
  isReady: boolean;
  isConnected: boolean;
  isReconnecting: boolean;

  // States
  connectionState: ConnectionState;
  sessionState: UISessionState;
  error: VoiceError | null;

  // Session data
  language: string | null;
  turnCount: number;
  emergencyFlag: boolean;

  // Reconnection info
  reconnectionAttempt: number;
  maxReconnectionAttempts: number;

  // Actions (these will be implemented by the hook that provides the context)
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
}

const VoiceContext = createContext<VoiceContextValue | null>(null);

interface VoiceProviderProps {
  children: React.ReactNode;
  // These functions will be provided by useVoiceSocket
  connect: () => void;
  disconnect: () => void;
  reconnect: () => void;
}

export function VoiceProvider({
  children,
  connect,
  disconnect,
  reconnect,
}: VoiceProviderProps) {
  const {
    sessionId,
    connectionState,
    sessionState,
    error,
    session,
    reconnection,
  } = useVoiceStore();

  const isReady = connectionState === 'ready';
  const isConnected = connectionState === 'connected' || connectionState === 'ready';

  const value = useMemo(
    () => ({
      sessionId,
      isReady,
      isConnected,
      isReconnecting: reconnection.isReconnecting,
      connectionState,
      sessionState,
      error,
      language: session.language,
      turnCount: session.turnCount,
      emergencyFlag: session.emergencyFlag,
      reconnectionAttempt: reconnection.attempt,
      maxReconnectionAttempts: reconnection.maxAttempts,
      connect,
      disconnect,
      reconnect,
    }),
    [
      sessionId,
      isReady,
      isConnected,
      reconnection.isReconnecting,
      connectionState,
      sessionState,
      error,
      session.language,
      session.turnCount,
      session.emergencyFlag,
      reconnection.attempt,
      reconnection.maxAttempts,
      connect,
      disconnect,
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
  return context?.isReady ?? false;
}
