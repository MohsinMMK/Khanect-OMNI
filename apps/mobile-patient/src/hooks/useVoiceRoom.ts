import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Room,
  RoomEvent,
  ConnectionState as LKConnectionState,
  DataPacket_Kind,
  type RemoteTrack,
  type RemoteTrackPublication,
  type RemoteParticipant,
} from 'livekit-client';
import { useVoiceStore } from '../stores/voiceStore';
import { getValidAccessToken } from '../lib/auth/token';
import { AUDIO_CONFIG } from '../config/audio';
import { voiceAnalytics } from '../lib/analytics/voice';
import type {
  VoiceTokenResponse,
  VoiceTokenErrorResponse,
  DataMessage,
  StateChangePayload,
  ErrorPayload,
  EmergencyPayload,
  BookingPayload,
  VoiceAvailabilityState,
  VoiceAvailabilityCode,
} from '../types/voice';

export interface UseVoiceRoomReturn {
  connect: () => Promise<void>;
  disconnect: () => void;
  reconnect: () => Promise<void>;
  isConnected: boolean;
  isAvailable: boolean;
  availability: VoiceAvailabilityState;
  error: Error | null;
  booking: BookingPayload | null;
  transcript: string;
}

// Resolve API base URL
function getApiBaseUrl(): string {
  return (
    process.env.EXPO_PUBLIC_API_URL ||
    process.env.EXPO_PUBLIC_VOICE_URL ||
    'https://api.khanect.com'
  );
}

// Parse availability error from HTTP response
function parseAvailabilityError(status: number, data: unknown): VoiceAvailabilityState {
  const defaultUnavailable: VoiceAvailabilityState = {
    isAvailable: false,
    code: 'VOICE_UNAVAILABLE',
    message: 'Voice service is temporarily unavailable. Please try again.',
    retryable: true,
    handoffRequired: false,
  };

  if (status === 401 || status === 403) {
    return {
      isAvailable: false,
      code: 'AUTH_REQUIRED',
      message: 'Please log in to use voice assistant.',
      retryable: false,
      handoffRequired: false,
    };
  }

  if (status === 429) {
    return {
      isAvailable: false,
      code: 'RATE_LIMITED',
      message: 'Too many voice requests. Please wait a moment.',
      retryable: true,
      handoffRequired: false,
    };
  }

  // Try to parse structured error response
  const errorResponse = data as VoiceTokenErrorResponse | undefined;
  if (errorResponse?.error?.code) {
    const code = errorResponse.error.code;
    const handoffOptions = errorResponse.error.handoff_options || [];
    
    return {
      isAvailable: false,
      code,
      message: errorResponse.error.message || defaultUnavailable.message,
      retryable: errorResponse.error.recoverable ?? true,
      handoffRequired: code === 'HANDOFF_REQUIRED' || code === 'VOICE_NOT_ENABLED',
      handoffOptions,
    };
  }

  return defaultUnavailable;
}

export function useVoiceRoom(): UseVoiceRoomReturn {
  const roomRef = useRef<Room | null>(null);
  const reconnectAttemptRef = useRef(0);
  const maxReconnectAttempts = 3; // Reduced from 6 for faster handoff decision
  const isManualDisconnectRef = useRef(false);
  const isReconnectingRef = useRef(false);

  const [error, setLocalError] = useState<Error | null>(null);
  const [booking, setBooking] = useState<BookingPayload | null>(null);
  const [transcript, setTranscript] = useState('');
  const [availability, setAvailability] = useState<VoiceAvailabilityState>({
    isAvailable: true,
    code: null,
    message: '',
    retryable: true,
    handoffRequired: false,
  });

  const {
    setSessionId,
    setConnectionState,
    setSessionState,
    setError,
    updateActivity,
    startReconnecting,
    incrementReconnectionAttempt,
    resetReconnection,
    setNextRetryIn,
    setEmergencyFlag,
    setLanguage,
    setBookingId,
    setAvailability: setStoreAvailability,
  } = useVoiceStore();

  // Fetch LiveKit token from backend
  const fetchVoiceToken = useCallback(
    async (language?: string): Promise<VoiceTokenResponse> => {
      const accessToken = await getValidAccessToken();
      const baseUrl = getApiBaseUrl();

      const res = await fetch(`${baseUrl}/api/ai/voice/token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ language: language || '' }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => undefined);
        const availabilityState = parseAvailabilityError(res.status, data);
        setAvailability(availabilityState);
        setStoreAvailability(availabilityState);
        
        throw new Error(availabilityState.message);
      }

      // Reset availability on success
      const successState: VoiceAvailabilityState = {
        isAvailable: true,
        code: null,
        message: '',
        retryable: true,
        handoffRequired: false,
      };
      setAvailability(successState);
      setStoreAvailability(successState);

      return res.json();
    },
    [setStoreAvailability]
  );

  // Handle data channel messages from the agent
  const handleDataMessage = useCallback(
    (payload: Uint8Array) => {
      try {
        const text = new TextDecoder().decode(payload);
        const message: DataMessage = JSON.parse(text);
        updateActivity();

        switch (message.type) {
          case 'transcript': {
            const tp = message.payload as { text: string; isFinal: boolean; role: string };
            if (tp.role === 'assistant' && tp.isFinal) {
              setTranscript(tp.text);
            } else if (tp.role === 'user' && tp.isFinal) {
              setTranscript(tp.text);
            }
            break;
          }

          case 'state_change': {
            const sc = message.payload as StateChangePayload;
            switch (sc.newState) {
              case 'authenticating':
                setConnectionState('authenticating');
                break;
              case 'listening':
                setConnectionState('ready');
                setSessionState('listening');
                break;
              case 'processing':
                setSessionState('processing');
                break;
              case 'responding':
                setSessionState('responding');
                break;
              case 'disconnected':
              case 'completed':
              case 'error':
                setConnectionState('disconnected');
                setSessionState('idle');
                break;
            }
            break;
          }

          case 'error': {
            const ep = message.payload as ErrorPayload;
            setError({
              code: ep.code,
              message: ep.message,
              timestamp: Date.now(),
            });
            
            // Track recoverable errors for analytics
            voiceAnalytics.trackEvent('voice_error', {
              code: ep.code,
              recoverable: ep.recoverable,
            });
            
            if (!ep.recoverable) {
              // Unrecoverable error - require handoff
              setAvailability(prev => ({
                ...prev,
                isAvailable: false,
                code: 'HANDOFF_REQUIRED' as VoiceAvailabilityCode,
                handoffRequired: true,
              }));
              disconnect();
            }
            break;
          }

          case 'emergency': {
            const em = message.payload as EmergencyPayload;
            setEmergencyFlag(true);
            voiceAnalytics.trackEvent('emergency_detected', { reason: em.reason });
            console.error('Emergency detected:', em.reason);
            break;
          }

          case 'booking': {
            const bp = message.payload as BookingPayload;
            setBookingId(bp.bookingId);
            setBooking(bp);
            voiceAnalytics.trackEvent('booking_received', { 
              department: bp.department,
              hasDoctor: !!bp.doctorName,
            });
            break;
          }

          case 'availability': {
            const av = message.payload as VoiceAvailabilityState;
            setAvailability(av);
            setStoreAvailability(av);
            break;
          }
        }
      } catch (err) {
        console.error('Failed to parse data message:', err);
        voiceAnalytics.trackEvent('data_message_parse_error', {
          error: err instanceof Error ? err.message : 'Unknown',
        });
      }
    },
    [
      updateActivity,
      setConnectionState,
      setSessionState,
      setError,
      setEmergencyFlag,
      setBookingId,
      setStoreAvailability,
    ]
  );

  // Connect to LiveKit room
  const connect = useCallback(async (): Promise<void> => {
    if (
      roomRef.current &&
      roomRef.current.state !== LKConnectionState.Disconnected
    ) {
      return;
    }

    isManualDisconnectRef.current = false;
    isReconnectingRef.current = false;
    setLocalError(null);
    setConnectionState('connecting');
    voiceAnalytics.trackEvent('voice_connect_start');

    try {
      const tokenResponse = await fetchVoiceToken();
      setSessionId(tokenResponse.session_id);

      const room = new Room({
        adaptiveStream: true,
        dynacast: true,
      });

      // Room event handlers
      room.on(RoomEvent.Connected, () => {
        resetReconnection();
        reconnectAttemptRef.current = 0;
        isReconnectingRef.current = false;
        setConnectionState('connected');
        voiceAnalytics.trackEvent('voice_connected', {
          roomName: tokenResponse.room_name,
        });
      });

      room.on(RoomEvent.Disconnected, (reason?: string) => {
        setConnectionState('disconnected');
        setSessionState('idle');

        voiceAnalytics.trackEvent('voice_disconnected', { reason: reason || 'unknown' });

        // Only auto-reconnect if not manually disconnected and not already reconnecting
        if (
          !isManualDisconnectRef.current &&
          !isReconnectingRef.current &&
          reconnectAttemptRef.current < maxReconnectAttempts
        ) {
          attemptReconnect();
        } else if (reconnectAttemptRef.current >= maxReconnectAttempts) {
          // Max reconnection attempts reached - require handoff
          setAvailability(prev => ({
            ...prev,
            isAvailable: false,
            code: 'HANDOFF_REQUIRED',
            message: 'Voice connection lost. Please contact reception for assistance.',
            retryable: false,
            handoffRequired: true,
          }));
          voiceAnalytics.trackEvent('voice_max_reconnect_reached');
        }
      });

      room.on(RoomEvent.Reconnecting, () => {
        isReconnectingRef.current = true;
        startReconnecting();
        voiceAnalytics.trackEvent('voice_reconnecting', {
          attempt: reconnectAttemptRef.current + 1,
        });
      });

      room.on(RoomEvent.Reconnected, () => {
        resetReconnection();
        isReconnectingRef.current = false;
        setConnectionState('ready');
        setSessionState('listening');
        voiceAnalytics.trackEvent('voice_reconnected');
      });

      room.on(
        RoomEvent.TrackSubscribed,
        (
          _track: RemoteTrack,
          _publication: RemoteTrackPublication,
          _participant: RemoteParticipant,
        ) => {
          // LiveKit auto-plays subscribed audio tracks in React Native.
          // The agent's TTS audio will play automatically once subscribed.
          setSessionState('responding');
        },
      );

      room.on(
        RoomEvent.DataReceived,
        (
          payload: Uint8Array,
          _participant?: RemoteParticipant,
          _kind?: DataPacket_Kind,
        ) => {
          handleDataMessage(payload);
        },
      );

      // Connect to the room
      await room.connect(tokenResponse.url, tokenResponse.token);

      // Enable local microphone
      await room.localParticipant.setMicrophoneEnabled(true);

      roomRef.current = room;
      setConnectionState('ready');
      setSessionState('listening');
    } catch (err) {
      console.error('Failed to connect to voice room:', err);
      const connectError =
        err instanceof Error ? err : new Error('Connection failed');
      setLocalError(connectError);
      setConnectionState('disconnected');
      setError({
        code: 'CONNECTION_FAILED',
        message: connectError.message,
        timestamp: Date.now(),
      });
      voiceAnalytics.trackEvent('voice_connect_error', {
        error: connectError.message,
      });
    }
  }, [
    fetchVoiceToken,
    handleDataMessage,
    setSessionId,
    setConnectionState,
    setSessionState,
    setError,
    resetReconnection,
    startReconnecting,
  ]);

  // Exponential backoff reconnection with bounded degraded retry
  const attemptReconnect = useCallback(() => {
    if (reconnectAttemptRef.current >= maxReconnectAttempts) {
      setError({
        code: 'MAX_RECONNECT',
        message: 'Could not reconnect after multiple attempts',
        timestamp: Date.now(),
      });
      return;
    }

    reconnectAttemptRef.current++;
    isReconnectingRef.current = true;
    incrementReconnectionAttempt();
    startReconnecting();

    // Use shorter delays for first attempts, then faster handoff decision
    const delay = Math.min(
      1000 * Math.pow(1.5, reconnectAttemptRef.current - 1), // Gentler exponential
      8000, // Cap at 8 seconds instead of 32 for faster handoff
    );
    setNextRetryIn(delay);

    voiceAnalytics.trackEvent('voice_reconnect_scheduled', {
      attempt: reconnectAttemptRef.current,
      delayMs: delay,
    });

    setTimeout(() => {
      connect();
    }, delay);
  }, [
    connect,
    incrementReconnectionAttempt,
    startReconnecting,
    setNextRetryIn,
    setError,
  ]);

  // Disconnect
  const disconnect = useCallback(() => {
    isManualDisconnectRef.current = true;
    isReconnectingRef.current = false;

    if (roomRef.current) {
      roomRef.current.disconnect();
      roomRef.current = null;
    }

    reconnectAttemptRef.current = 0;
    resetReconnection();
    setConnectionState('disconnected');
    setSessionState('idle');
    setTranscript('');
    setBooking(null);
    voiceAnalytics.trackEvent('voice_disconnect');
  }, [resetReconnection, setConnectionState, setSessionState]);

  // Manual reconnect - full reset and reconnect
  const reconnect = useCallback(async (): Promise<void> => {
    voiceAnalytics.trackEvent('voice_manual_reconnect');
    reconnectAttemptRef.current = 0;
    isReconnectingRef.current = false;
    disconnect();
    await new Promise((resolve) => setTimeout(resolve, 100));
    await connect();
  }, [disconnect, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (roomRef.current) {
        roomRef.current.disconnect();
        roomRef.current = null;
      }
    };
  }, []);

  const isConnected =
    roomRef.current?.state === LKConnectionState.Connected;

  return {
    connect,
    disconnect,
    reconnect,
    isConnected,
    isAvailable: availability.isAvailable,
    availability,
    error,
    booking,
    transcript,
  };
}
