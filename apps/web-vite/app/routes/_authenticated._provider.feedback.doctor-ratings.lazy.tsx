// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/doctor-ratings")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Doctor Ratings"} description={"View doctor satisfaction ratings."} />
      </PageSurface>
  ),
});
