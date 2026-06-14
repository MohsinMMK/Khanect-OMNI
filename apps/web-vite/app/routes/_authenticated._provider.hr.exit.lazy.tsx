// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/exit")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Exit & Offboarding"} description={"Employee exit and offboarding workflow."} />
      </PageSurface>
  ),
});
