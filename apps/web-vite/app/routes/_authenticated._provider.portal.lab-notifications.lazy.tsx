// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/lab-notifications")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Lab Notifications"} description={"Lab result notifications to patients."} />
      </PageSurface>
  ),
});
