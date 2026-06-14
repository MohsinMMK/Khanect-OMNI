// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/records")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Portal Records"} description={"Patient medical records access."} />
      </PageSurface>
  ),
});
