// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/peer-review")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Peer Reviews"} description={"Manage peer review processes."} />
      </PageSurface>
  ),
});
