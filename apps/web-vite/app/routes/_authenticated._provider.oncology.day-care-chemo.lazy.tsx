// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/day-care-chemo")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Day care chemo"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
