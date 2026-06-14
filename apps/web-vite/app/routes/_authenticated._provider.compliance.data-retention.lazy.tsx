// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/data-retention")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Data Retention"} description={"Manage data retention policies."} />
      </PageSurface>
  ),
});
