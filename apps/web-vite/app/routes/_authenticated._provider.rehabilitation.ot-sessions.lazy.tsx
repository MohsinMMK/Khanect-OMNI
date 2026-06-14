// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/rehabilitation/ot-sessions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ot sessions"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
