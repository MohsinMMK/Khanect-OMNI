// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/device-rentals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Device Rentals"} description={"Manage medical device rentals for home use."} />
      </PageSurface>
  ),
});
