// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/immunotherapy")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Immunotherapy"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
