import { createLazyFileRoute } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";

export const Route = createLazyFileRoute("/_authenticated/_provider")({
  component: ProviderLayout,
});

function ProviderLayout() {
  return <AppShell persona="provider" />;
}
