// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/audits")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Clinical Audits"} description={"Manage clinical audit processes."} />
      </PageSurface>
  ),
});
