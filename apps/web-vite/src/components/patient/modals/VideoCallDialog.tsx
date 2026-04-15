"use client";

import { useEffect } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@khanect/ui";
import { useLiveKit } from "../../../lib/livekit/useLiveKit";

interface VideoCallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string;
  patientName: string;
}

export function VideoCallDialog({
  open,
  onOpenChange,
  patientId,
  patientName,
}: VideoCallDialogProps) {
  const { state, tokenData, startVideoCall, endCall, isLoading } = useLiveKit();

  useEffect(() => {
    if (open && state.status === "idle") {
      const roomName = `consult:${patientId}:${Date.now()}`;
      startVideoCall(roomName, patientId);
    }
  }, [open, state.status, startVideoCall, patientId]);

  useEffect(() => {
    if (!open && state.status !== "idle") {
      endCall();
    }
  }, [open, state.status, endCall]);

  const handleOpenChange = async (value: boolean) => {
    if (!value) {
      await endCall();
    }
    onOpenChange(value);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl w-[90vw] h-[80vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-4 py-3 border-b shrink-0">
          <DialogTitle>Video Consult — {patientName}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 relative bg-black">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-white">
              <div className="flex flex-col items-center gap-3">
                <div className="size-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="text-sm">Connecting...</span>
              </div>
            </div>
          )}
          {tokenData && (
            <LiveKitRoom
              token={tokenData.token}
              serverUrl={tokenData.wsUrl}
              connect={true}
              audio={true}
              video={true}
              onDisconnected={() => handleOpenChange(false)}
              className="h-full"
            >
              <VideoConference />
            </LiveKitRoom>
          )}
          {state.status === "error" && !isLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-white">
              <div className="text-center px-4">
                <p className="text-red-400 mb-2 font-medium">Connection failed</p>
                <p className="text-sm text-white/70">{state.error}</p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
