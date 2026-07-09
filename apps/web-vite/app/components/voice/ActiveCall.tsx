import { useEffect } from "react";
import { LiveKitRoom, useRoomContext } from "@livekit/components-react";
import { RoomEvent } from "livekit-client";
import type { VoiceCallState } from "../../lib/livekit/types";
import { cn } from "@khanect/ui/lib/utils";

interface ActiveCallProps {
  token: string;
  wsUrl: string;
  agentStatus: VoiceCallState["agentStatus"];
  muted: boolean;
  onDisconnected: () => void;
  onAgentStatusChange: (status: VoiceCallState["agentStatus"]) => void;
}

function AgentStatusIndicator({ status }: { status: VoiceCallState["agentStatus"] }) {
  const statusConfig = {
    connecting: { color: "bg-secondary", text: "Connecting..." },
    listening: { color: "bg-primary", text: "Listening" },
    thinking: { color: "bg-secondary", text: "Thinking..." },
    speaking: { color: "bg-primary", text: "Speaking" },
    ended: { color: "bg-muted-foreground", text: "Ended" },
  };

  const config = statusConfig[status];

  return (
    <div className="flex items-center gap-2">
      <span className={cn("size-3 animate-pulse rounded-full", config.color)} />
      <span className="text-sm text-muted-foreground">{config.text}</span>
    </div>
  );
}

function RoomEventHandler({
  onAgentStatusChange,
}: {
  onAgentStatusChange: (status: VoiceCallState["agentStatus"]) => void;
}) {
  const room = useRoomContext();

  useEffect(() => {
    // Listen for agent state changes via data messages
    const handleDataReceived = (payload: Uint8Array, participant?: { identity: string }) => {
      if (participant?.identity?.includes("agent")) {
        try {
          const data = JSON.parse(new TextDecoder().decode(payload));
          if (data.type === "agent-status") {
            onAgentStatusChange(data.status);
          }
        } catch {
          // Ignore invalid data
        }
      }
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room, onAgentStatusChange]);

  return null;
}

export function ActiveCall({
  token,
  wsUrl,
  agentStatus,
  muted,
  onDisconnected,
  onAgentStatusChange,
}: ActiveCallProps) {
  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      audio={!muted}
      video={false}
      onDisconnected={onDisconnected}
    >
      <RoomEventHandler onAgentStatusChange={onAgentStatusChange} />
      <div className="flex flex-col items-center gap-6 p-8">
        <AgentStatusIndicator status={agentStatus} />
        {/* Audio visualizer or avatar would go here */}
      </div>
    </LiveKitRoom>
  );
}
