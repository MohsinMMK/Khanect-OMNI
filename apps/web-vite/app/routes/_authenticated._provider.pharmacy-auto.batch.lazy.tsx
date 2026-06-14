// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/batch")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Batch Processing"} description={"Batch preparation tracking."} />
      </PageSurface>
  ),
});
