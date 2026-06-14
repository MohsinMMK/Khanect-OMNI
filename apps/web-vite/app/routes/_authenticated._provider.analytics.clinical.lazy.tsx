// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/clinical")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Clinical Outcomes"} description={"Treatment success rates and outcomes."} />
      </PageSurface>
  ),
});
