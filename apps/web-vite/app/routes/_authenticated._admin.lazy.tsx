import { createLazyFileRoute } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";

export const Route = createLazyFileRoute("/_authenticated/_admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return <AppShell persona="admin" />;
}
