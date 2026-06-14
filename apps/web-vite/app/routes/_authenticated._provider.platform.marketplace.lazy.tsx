// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/platform/marketplace")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Marketplace"} description={"App marketplace."} />
      </PageSurface>
  ),
});
