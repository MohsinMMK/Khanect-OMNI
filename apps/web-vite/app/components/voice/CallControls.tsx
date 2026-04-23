import { useState } from "react";
import { Button } from "@khanect/ui";
import { Microphone, MicrophoneSlash, PhoneDisconnect } from "@phosphor-icons/react";

interface CallControlsProps {
  muted: boolean;
  onMuteToggle: () => void;
  onEndCall: () => void;
}

export function CallControls({ muted, onMuteToggle, onEndCall }: CallControlsProps) {
  const [isEnding, setIsEnding] = useState(false);

  const handleEndCall = async () => {
    setIsEnding(true);
    await onEndCall();
    setIsEnding(false);
  };

  return (
    <div className="flex items-center gap-4">
      <Button
        size="icon"
        variant={muted ? "outline" : "default"}
        onClick={onMuteToggle}
        aria-label={muted ? "Unmute" : "Mute"}
      >
        {muted ? <MicrophoneSlash /> : <Microphone />}
      </Button>

      <Button
        size="icon"
        variant="destructive"
        onClick={handleEndCall}
        disabled={isEnding}
        aria-label="End call"
      >
        <PhoneDisconnect />
      </Button>
    </div>
  );
}
