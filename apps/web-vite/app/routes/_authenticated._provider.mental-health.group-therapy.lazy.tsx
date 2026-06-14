// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/group-therapy")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Group therapy"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
