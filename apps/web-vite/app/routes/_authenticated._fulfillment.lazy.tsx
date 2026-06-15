import { createLazyFileRoute } from "@tanstack/react-router";
import { AppShell } from "../components/shell/AppShell";

export const Route = createLazyFileRoute("/_authenticated/_fulfillment")({
  component: FulfillmentLayout,
});

function FulfillmentLayout() {
  return <AppShell persona="fulfillment" />;
}
