import { createLazyFileRoute } from "@tanstack/react-router";
import { useLiveKit } from "../lib/livekit/useLiveKit";
import { PreJoin } from "../components/voice/PreJoin";
import { ActiveCall } from "../components/voice/ActiveCall";
import { CallControls } from "../components/voice/CallControls";
import type { LocalUserChoices } from "@livekit/components-react";
import { Button, Card, CardContent } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/voice/")({
  component: VoicePage,
});

function VoicePage() {
  const { state, tokenData, startCall, endCall, setMuted, setAgentStatus, setCallStatus } =
    useLiveKit();

  const handlePreJoinSubmit = async (choices: LocalUserChoices) => {
    if (choices.audioEnabled) {
      await startCall();
    }
  };

  const handlePreJoinError = (error: Error) => {
    console.error("PreJoin error:", error);
  };

  const handleDisconnected = () => {
    setCallStatus("disconnected");
  };

  return (
    <PageSurface className="flex-1">
      {state.status === "idle" && (
        <>
          <PageHeader
            title="Voice"
            description="Start a LiveKit session with the hospital voice agent"
          />
          <PreJoin onSubmit={handlePreJoinSubmit} onError={handlePreJoinError} />
        </>
      )}

      {(state.status === "connecting" || state.status === "connected") && tokenData && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1">
            <ActiveCall
              token={tokenData.token}
              wsUrl={tokenData.wsUrl}
              agentStatus={state.agentStatus}
              muted={state.muted}
              onDisconnected={handleDisconnected}
              onAgentStatusChange={setAgentStatus}
            />
          </div>
          <div className="flex justify-center border-t p-6">
            <CallControls
              muted={state.muted}
              onMuteToggle={() => setMuted(!state.muted)}
              onEndCall={endCall}
            />
          </div>
        </div>
      )}

      {state.status === "error" && (
        <Card className="flex-1 shadow-xs">
          <CardContent className="flex h-full flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 text-destructive">
              <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="mb-2 text-lg font-semibold">Connection Error</h2>
            <p className="mb-4 text-muted-foreground">{state.error}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      )}
    </PageSurface>
  );
}
