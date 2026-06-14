// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/bookings")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Portal Bookings"} description={"Online appointment bookings."} />
      </PageSurface>
  ),
});
