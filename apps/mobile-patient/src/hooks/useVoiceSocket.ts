import { useCallback, useEffect, useRef, useState } from 'react';
import { useVoiceStore } from '../stores/voiceStore';
import { getValidAccessToken } from '../lib/auth/token';
import type {
  VoiceMessage,
  VoiceMessageType,
  ConnectionState,
  ErrorPayload,
  StateChangePayload,
  EmergencyPayload,
  defaultVoiceConfig,
} from '../types/voice';

// WebSocket singleton to prevent multiple connections
let globalWebSocket: WebSocket | null = null;
let globalReconnectTimer: ReturnType<typeof setTimeout> | null = null;
let globalHeartbeatTimer: ReturnType<typeof setInterval> | null = null;

interface UseVoiceSocketReturn {
  connect: () => Promise<void>;
  disconnect: () => void;
  reconnect: () => Promise<void>;
  send: (message: Omit<VoiceMessage, 'timestamp'>) => boolean;
  isConnected: boolean;
  error: Error | null;
}

export function useVoiceSocket(): UseVoiceSocketReturn {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptRef = useRef(0);
  const maxReconnectAttempts = 6; // ~60 seconds with exponential backoff
  const isManualDisconnectRef = useRef(false);

  const {
    setSessionId,
    setConnectionState,
    setError,
    updateActivity,
    startReconnecting,
    incrementReconnectionAttempt,
    resetReconnection,
    setNextRetryIn,
    setEmergencyFlag,
    setLanguage,
    sessionId,
  } = useVoiceStore();

  const [error, setLocalError] = useState<Error | null>(null);

  // Resolve WebSocket URL
  const getWebSocketUrl = useCallback(async (): Promise<string> => {
    const baseUrl = process.env.EXPO_PUBLIC_VOICE_URL || process.env.EXPO_PUBLIC_API_URL || 'wss://api.khanect.com';
    const token = await getValidAccessToken();
    const wsProtocol = baseUrl.startsWith('https') ? 'wss' : 'ws';
    const wsHost = baseUrl.replace(/^https?:\/\//, '').replace(/^wss?:\/\//, '');
    return `${wsProtocol}://${wsHost}/api/ai/voice/stream?token=${encodeURIComponent(token || '')}`;
  }, []);

  // Clear all timers
  const clearTimers = useCallback(() => {
    if (globalReconnectTimer) {
      clearTimeout(globalReconnectTimer);
      globalReconnectTimer = null;
    }
    if (globalHeartbeatTimer) {
      clearInterval(globalHeartbeatTimer);
      globalHeartbeatTimer = null;
    }
  }, []);

  // Handle incoming messages
  const handleMessage = useCallback(
    (event: MessageEvent) => {
      try {
        const message: VoiceMessage = JSON.parse(event.data);
        updateActivity();

        switch (message.type) {
          case 'state_change':
            handleStateChange(message.payload as StateChangePayload);
            break;

          case 'error':
            handleError(message.payload as ErrorPayload);
            break;

          case 'emergency':
            handleEmergency(message.payload as EmergencyPayload);
            break;

          case 'pong':
            // Heartbeat response, just update activity
            break;

          case 'transcript':
            // Handle transcript (will be implemented with audio processing)
            break;

          case 'response':
            // Handle response (will be implemented with audio processing)
            break;
        }
      } catch (err) {
        console.error('Failed to parse voice message:', err);
      }
    },
    [updateActivity, setEmergencyFlag, setLanguage, setError, setConnectionState]
  );

  // Handle state changes from server
  const handleStateChange = useCallback(
    (payload: StateChangePayload) => {
      // Map backend states to connection/session states
      switch (payload.newState) {
        case 'authenticating':
          setConnectionState('authenticating');
          break;
        case 'listening':
        case 'processing':
        case 'responding':
          setConnectionState('ready');
          break;
        case 'disconnected':
        case 'completed':
        case 'error':
          setConnectionState('disconnected');
          break;
      }
    },
    [setConnectionState]
  );

  // Handle errors from server
  const handleError = useCallback(
    (payload: ErrorPayload) => {
      setError({
        code: payload.code,
        message: payload.message,
        timestamp: Date.now(),
      });

      if (!payload.recoverable) {
        disconnect();
      }
    },
    [setError]
  );

  // Handle emergency from server
  const handleEmergency = useCallback(
    (payload: EmergencyPayload) => {
      setEmergencyFlag(true);
      // Emergency UI handling will be implemented in the component
      console.error('Emergency detected:', payload.reason);
    },
    [setEmergencyFlag]
  );

  // Send heartbeat
  const startHeartbeat = useCallback(() => {
    clearTimers();
    globalHeartbeatTimer = setInterval(() => {
      if (wsRef.current?.readyState === WebSocket.OPEN) {
        send({
          type: 'ping',
          payload: {},
          session_id: sessionId || '',
        });
      }
    }, 5000); // 5 second heartbeat
  }, [sessionId, clearTimers]);

  // Connect to WebSocket
  const connect = useCallback(async (): Promise<void> => {
    // Prevent multiple simultaneous connections
    if (wsRef.current?.readyState === WebSocket.OPEN ||
        wsRef.current?.readyState === WebSocket.CONNECTING) {
      console.log('WebSocket already connected or connecting');
      return;
    }

    isManualDisconnectRef.current = false;
    setLocalError(null);
    setConnectionState('connecting');

    try {
      const wsUrl = await getWebSocketUrl();
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('Voice WebSocket connected');
        wsRef.current = ws;
        globalWebSocket = ws;
        reconnectAttemptRef.current = 0;
        resetReconnection();
        setConnectionState('connected');
        startHeartbeat();
      };

      ws.onmessage = handleMessage;

      ws.onerror = (event) => {
        console.error('Voice WebSocket error:', event);
        setLocalError(new Error('WebSocket error'));
      };

      ws.onclose = (event) => {
        console.log('Voice WebSocket closed:', event.code, event.reason);
        clearTimers();
        setConnectionState('disconnected');

        // Attempt reconnection if not manually disconnected
        if (!isManualDisconnectRef.current && reconnectAttemptRef.current < maxReconnectAttempts) {
          attemptReconnect();
        }
      };

      wsRef.current = ws;
      globalWebSocket = ws;
    } catch (err) {
      console.error('Failed to connect voice WebSocket:', err);
      setLocalError(err instanceof Error ? err : new Error('Connection failed'));
      setConnectionState('disconnected');
    }
  }, [
    getWebSocketUrl,
    handleMessage,
    setConnectionState,
    resetReconnection,
    startHeartbeat,
    clearTimers,
  ]);

  // Attempt reconnection with exponential backoff
  const attemptReconnect = useCallback(() => {
    if (reconnectAttemptRef.current >= maxReconnectAttempts) {
      console.log('Max reconnection attempts reached');
      setError({
        code: 'MAX_RECONNECT',
        message: 'Could not reconnect after multiple attempts',
        timestamp: Date.now(),
      });
      return;
    }

    reconnectAttemptRef.current++;
    incrementReconnectionAttempt();
    startReconnecting();

    // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 32s
    const delay = Math.min(1000 * Math.pow(2, reconnectAttemptRef.current - 1), 32000);
    setNextRetryIn(delay);

    console.log(`Reconnecting in ${delay}ms (attempt ${reconnectAttemptRef.current}/${maxReconnectAttempts})`);

    globalReconnectTimer = setTimeout(() => {
      connect();
    }, delay);
  }, [connect, incrementReconnectionAttempt, startReconnecting, setNextRetryIn, setError]);

  // Disconnect WebSocket
  const disconnect = useCallback(() => {
    isManualDisconnectRef.current = true;
    clearTimers();

    if (wsRef.current) {
      if (wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close(1000, 'Manual disconnect');
      }
      wsRef.current = null;
      globalWebSocket = null;
    }

    reconnectAttemptRef.current = 0;
    resetReconnection();
    setConnectionState('disconnected');
  }, [clearTimers, resetReconnection, setConnectionState]);

  // Manual reconnect
  const reconnect = useCallback(async (): Promise<void> => {
    disconnect();
    // Small delay to ensure clean disconnect
    await new Promise((resolve) => setTimeout(resolve, 100));
    await connect();
  }, [disconnect, connect]);

  // Send message
  const send = useCallback(
    (message: Omit<VoiceMessage, 'timestamp'>): boolean => {
      if (wsRef.current?.readyState !== WebSocket.OPEN) {
        console.warn('Cannot send message: WebSocket not open');
        return false;
      }

      try {
        const fullMessage: VoiceMessage = {
          ...message,
          timestamp: Date.now(),
        };
        wsRef.current.send(JSON.stringify(fullMessage));
        return true;
      } catch (err) {
        console.error('Failed to send message:', err);
        return false;
      }
    },
    []
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      // Only cleanup if this is the last component using the hook
      // In a real app, you'd use a ref count
      clearTimers();
    };
  }, [clearTimers]);

  const isConnected = wsRef.current?.readyState === WebSocket.OPEN;

  return {
    connect,
    disconnect,
    reconnect,
    send,
    isConnected,
    error,
  };
}
