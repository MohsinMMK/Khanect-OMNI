import { createLazyFileRoute } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";

export const Route = createLazyFileRoute("/_authenticated/_facilities")({
  component: FacilitiesLayout,
});

function FacilitiesLayout() {
  return <AppShell persona="facilities" />;
}
