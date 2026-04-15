/**
 * LiveKit hook for voice call management.
 */

import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { requestLiveKitTokenServerFn, endLiveKitSessionServerFn } from "../server-fns/livekit";
import type { VoiceCallState, LiveKitTokenResponse } from "./types";

export function useLiveKit() {
  const [state, setState] = useState<VoiceCallState>({
    status: "idle",
    agentStatus: "connecting",
    roomName: null,
    participantIdentity: null,
    error: null,
    muted: false,
  });

  const [tokenData, setTokenData] = useState<LiveKitTokenResponse | null>(null);

  const requestTokenMutation = useMutation({
    mutationFn: ({ roomName, patientId }: { roomName?: string; patientId?: string }) =>
      requestLiveKitTokenServerFn({ data: { roomName, patientId } }),
    onSuccess: (data) => {
      setTokenData(data);
      setState((prev) => ({
        ...prev,
        status: "connecting",
        roomName: data.roomName,
        participantIdentity: data.participantIdentity,
        error: null,
      }));
    },
    onError: (error) => {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: error instanceof Error ? error.message : "Failed to get token",
      }));
    },
  });

  const startCall = useCallback(async () => {
    setState((prev) => ({ ...prev, status: "requesting-permission" }));
    await requestTokenMutation.mutateAsync({});
  }, [requestTokenMutation]);

  const startVideoCall = useCallback(
    async (roomName: string, patientId?: string) => {
      setState((prev) => ({ ...prev, status: "requesting-permission" }));
      await requestTokenMutation.mutateAsync({ roomName, patientId });
    },
    [requestTokenMutation],
  );

  const endCall = useCallback(async () => {
    if (state.roomName) {
      await endLiveKitSessionServerFn({ data: { roomName: state.roomName } });
      setTokenData(null);
      setState({
        status: "idle",
        agentStatus: "ended",
        roomName: null,
        participantIdentity: null,
        error: null,
        muted: false,
      });
    }
  }, [state.roomName]);

  const setMuted = useCallback((muted: boolean) => {
    setState((prev) => ({ ...prev, muted }));
  }, []);

  const setAgentStatus = useCallback((agentStatus: VoiceCallState["agentStatus"]) => {
    setState((prev) => ({ ...prev, agentStatus }));
  }, []);

  const setCallStatus = useCallback((status: VoiceCallState["status"]) => {
    setState((prev) => ({ ...prev, status }));
  }, []);

  return {
    state,
    tokenData,
    startCall,
    startVideoCall,
    endCall,
    setMuted,
    setAgentStatus,
    setCallStatus,
    isLoading: requestTokenMutation.isPending,
  };
}
