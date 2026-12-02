"use client";

import { useEffect } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";
import { Dialog, DialogPopup, DialogHeader, DialogTitle, Spinner } from "@khanect/ui";
import { useLiveKit } from "../../../lib/livekit/useLiveKit";

/** Fixed copy for a failed connection: the server's error text never reaches the page (SafeMessage). */
export const VIDEO_CALL_ERROR = "We couldn't connect the video call. Check your connection and try again.";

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
      <DialogPopup className="max-w-4xl w-[90vw] h-[80vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-4 py-3 border-b shrink-0">
          <DialogTitle>Video Consult — {patientName}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 relative bg-muted">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <div className="flex flex-col items-center gap-3">
                <Spinner className="size-8" aria-hidden="true" />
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
            <div role="alert" className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col gap-2 px-4 text-center">
                <p className="font-medium text-destructive">Connection failed</p>
                <p className="text-sm text-muted-foreground">{VIDEO_CALL_ERROR}</p>
              </div>
            </div>
          )}
        </div>
      </DialogPopup>
    </Dialog>
  );
}
