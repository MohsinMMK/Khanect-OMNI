// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/mood-tracking")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mood tracking"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
