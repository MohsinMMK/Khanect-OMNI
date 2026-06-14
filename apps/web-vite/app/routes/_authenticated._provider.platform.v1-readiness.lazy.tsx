// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/v1-readiness")({
  component: () => (
    <PageSurface>
        <PageHeader title={"V1.0 Readiness"} description={"v1.0 launch readiness checklist."} />
      </PageSurface>
  ),
});
