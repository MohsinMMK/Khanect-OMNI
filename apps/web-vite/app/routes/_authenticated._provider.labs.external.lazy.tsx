// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/labs/external")({
  component: () => (
    <PageSurface>
        <PageHeader title={"External Labs"} description={"External lab orders and result integration."} />
      </PageSurface>
  ),
});
