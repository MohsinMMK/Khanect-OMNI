import { memo } from "react";
import { PreJoin as LiveKitPreJoin } from "@livekit/components-react";
import type { LocalUserChoices } from "@livekit/components-react";

interface PreJoinProps {
  onSubmit: (choices: LocalUserChoices) => void;
  onError: (error: Error) => void;
}

export const PreJoin = memo(function PreJoin({ onSubmit, onError }: PreJoinProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <h2 className="text-xl font-semibold mb-4">Start Voice Call</h2>
      <p className="text-muted-foreground mb-6">
        Connect with our AI assistant for help with appointments, prescriptions, and more.
      </p>
      <LiveKitPreJoin
        onSubmit={onSubmit}
        onError={onError}
        defaults={{
          audioEnabled: true,
          videoEnabled: false, // Voice only
        }}
        joinLabel="Start Call"
        micLabel="Microphone"
        camLabel="Camera"
      />
    </div>
  );
});
