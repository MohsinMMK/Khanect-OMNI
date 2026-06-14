// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/biopsy-tracking")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Biopsy tracking"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
