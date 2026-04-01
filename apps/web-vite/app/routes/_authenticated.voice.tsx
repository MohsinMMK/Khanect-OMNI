import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/voice")({
  component: VoiceLayout,
});

function VoiceLayout() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col">
      <Outlet />
    </div>
  );
}
