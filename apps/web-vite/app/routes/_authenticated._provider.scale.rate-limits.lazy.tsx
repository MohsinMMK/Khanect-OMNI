// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/rate-limits")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Rate Limits"} description={"Manage API rate limiting rules."} />
      </PageSurface>
  ),
});
