// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/orthodontic")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Orthodontic Tracking"} description={"Track orthodontic treatments."} />
      </PageSurface>
  ),
});
