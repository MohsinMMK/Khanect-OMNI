import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import { VideoCallDialog } from "./VideoCallDialog";

const mockStartVideoCall = vi.fn();
const mockEndCall = vi.fn();

import type { VoiceCallState } from "../../../lib/livekit/types";

let mockLiveKitState: {
  state: Pick<VoiceCallState, "status">;
  tokenData: null | {
    token: string;
    wsUrl: string;
    roomName: string;
    participantIdentity: string;
    expiresAt: string;
  };
  isLoading: boolean;
} = {
  state: { status: "idle" },
  tokenData: null,
  isLoading: false,
};

vi.mock("../../../lib/livekit/useLiveKit", () => ({
  useLiveKit: () => ({
    state: mockLiveKitState.state,
    tokenData: mockLiveKitState.tokenData,
    startVideoCall: mockStartVideoCall,
    endCall: mockEndCall,
    isLoading: mockLiveKitState.isLoading,
  }),
}));

vi.mock("@livekit/components-react", () => ({
  LiveKitRoom: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="livekit-room">{children}</div>
  ),
  VideoConference: () => <div data-testid="video-conference">VideoConference</div>,
}));

describe("VideoCallDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockLiveKitState = {
      state: { status: "idle" },
      tokenData: null,
      isLoading: false,
    };
  });

  it("renders dialog and starts video call when opened", () => {
    render(
      <VideoCallDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    expect(screen.getByText("Video Consult — Alice Smith")).toBeInTheDocument();
    expect(mockStartVideoCall).toHaveBeenCalledTimes(1);
    expect(mockStartVideoCall).toHaveBeenCalledWith(
      expect.stringMatching(/^consult:p-123:\d+$/),
      "p-123",
    );
  });

  it("does not start call when closed", () => {
    render(
      <VideoCallDialog
        open={false}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    expect(mockStartVideoCall).not.toHaveBeenCalled();
  });

  it("shows loading state while connecting", () => {
    mockLiveKitState.isLoading = true;

    render(
      <VideoCallDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    expect(screen.getByText("Connecting...")).toBeInTheDocument();
  });

  it("renders video conference when token is available", () => {
    mockLiveKitState.tokenData = {
      token: "tkn",
      wsUrl: "wss://example.com",
      roomName: "consult:p-123:1",
      participantIdentity: "user:doc",
      expiresAt: new Date().toISOString(),
    };

    render(
      <VideoCallDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    expect(screen.getByTestId("livekit-room")).toBeInTheDocument();
    expect(screen.getByTestId("video-conference")).toBeInTheDocument();
  });

  it("shows error message on connection failure", () => {
    mockLiveKitState.state = { status: "error" };
    mockLiveKitState.isLoading = false;

    render(
      <VideoCallDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    expect(screen.getByText("Connection failed")).toBeInTheDocument();
  });
});
