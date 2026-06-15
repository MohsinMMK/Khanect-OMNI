import { createLazyFileRoute } from "@tanstack/react-router";
import { PlatformShell } from "../components/shell/PlatformShell";

export const Route = createLazyFileRoute("/_platform")({
  component: PlatformLayout,
});

function PlatformLayout() {
  return <PlatformShell />;
}
