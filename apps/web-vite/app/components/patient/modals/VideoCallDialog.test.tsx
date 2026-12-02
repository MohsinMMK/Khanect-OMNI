import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { render, screen } from "@testing-library/react";
import { VIDEO_CALL_ERROR, VideoCallDialog } from "./VideoCallDialog";

const mockStartVideoCall = vi.fn();
const mockEndCall = vi.fn();

import type { VoiceCallState } from "../../../lib/livekit/types";

let mockLiveKitState: {
  state: Pick<VoiceCallState, "status"> & { error?: string };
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
    // The coss Spinner, not a hand-rolled border spinner.
    const spinner = document.querySelector(".lucide-loader-circle, .lucide-loader-2");
    expect(spinner).not.toBeNull();
    expect(spinner).toHaveClass("animate-spin");
  });

  it("styles the call stage with semantic tokens only", () => {
    mockLiveKitState.isLoading = true;
    mockLiveKitState.state = { status: "error", error: "x" };

    render(
      <VideoCallDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    const popup = screen.getByText("Video Consult — Alice Smith").closest('[role="dialog"]')!;
    const classes = Array.from(popup.querySelectorAll("*")).flatMap((el) =>
      (el.getAttribute("class") ?? "").split(/\s+/),
    );
    expect(
      classes.filter((cls) =>
        /(?:^|:)(?:bg|text|border(?:-[xytrblse])?|ring|fill|stroke)-(?:black|white)(?![\w-])/.test(cls),
      ),
    ).toEqual([]);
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

  it("shows fixed, safe copy on failure, never the server's error text", () => {
    const raw = "twirp error: permission denied for room consult:p-123 (node 10.0.4.12)";
    mockLiveKitState.state = { status: "error", error: raw };

    const { baseElement } = render(
      <VideoCallDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId="p-123"
        patientName="Alice Smith"
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(VIDEO_CALL_ERROR);
    expect(baseElement.textContent).not.toContain("twirp");
    expect(baseElement.textContent).not.toContain("10.0.4.12");
  });
});
