// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/robots")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Robot Integration"} description={"Pharmacy robot fleet management."} />
      </PageSurface>
  ),
});
