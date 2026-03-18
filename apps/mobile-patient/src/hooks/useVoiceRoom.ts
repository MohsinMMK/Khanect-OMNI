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
import type {
  VoiceTokenResponse,
  DataMessage,
  StateChangePayload,
  ErrorPayload,
  EmergencyPayload,
  BookingPayload,
} from '../types/voice';

export interface UseVoiceRoomReturn {
  connect: () => Promise<void>;
  disconnect: () => void;
  reconnect: () => Promise<void>;
  isConnected: boolean;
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

export function useVoiceRoom(): UseVoiceRoomReturn {
  const roomRef = useRef<Room | null>(null);
  const reconnectAttemptRef = useRef(0);
  const maxReconnectAttempts = 6;
  const isManualDisconnectRef = useRef(false);

  const [error, setLocalError] = useState<Error | null>(null);
  const [booking, setBooking] = useState<BookingPayload | null>(null);
  const [transcript, setTranscript] = useState('');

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
        const text = await res.text().catch(() => 'Unknown error');
        throw new Error(`Voice token request failed (${res.status}): ${text}`);
      }

      return res.json();
    },
    [],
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
            if (!ep.recoverable) {
              disconnect();
            }
            break;
          }

          case 'emergency': {
            const em = message.payload as EmergencyPayload;
            setEmergencyFlag(true);
            console.error('Emergency detected:', em.reason);
            break;
          }

          case 'booking': {
            const bp = message.payload as BookingPayload;
            setBookingId(bp.bookingId);
            setBooking(bp);
            break;
          }
        }
      } catch (err) {
        console.error('Failed to parse data message:', err);
      }
    },
    [
      updateActivity,
      setConnectionState,
      setSessionState,
      setError,
      setEmergencyFlag,
      setBookingId,
    ],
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
    setLocalError(null);
    setConnectionState('connecting');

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
        setConnectionState('connected');
      });

      room.on(RoomEvent.Disconnected, () => {
        setConnectionState('disconnected');
        setSessionState('idle');

        if (
          !isManualDisconnectRef.current &&
          reconnectAttemptRef.current < maxReconnectAttempts
        ) {
          attemptReconnect();
        }
      });

      room.on(RoomEvent.Reconnecting, () => {
        startReconnecting();
      });

      room.on(RoomEvent.Reconnected, () => {
        resetReconnection();
        setConnectionState('ready');
        setSessionState('listening');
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

  // Exponential backoff reconnection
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
    incrementReconnectionAttempt();
    startReconnecting();

    const delay = Math.min(
      1000 * Math.pow(2, reconnectAttemptRef.current - 1),
      32000,
    );
    setNextRetryIn(delay);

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
  }, [resetReconnection, setConnectionState, setSessionState]);

  // Manual reconnect
  const reconnect = useCallback(async (): Promise<void> => {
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
    error,
    booking,
    transcript,
  };
}
