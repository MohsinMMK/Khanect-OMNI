// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/rehabilitation/pt-sessions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pt sessions"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
