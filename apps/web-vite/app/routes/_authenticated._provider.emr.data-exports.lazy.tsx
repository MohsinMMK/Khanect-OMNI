// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/data-exports")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Data Exports"} description={"Manage patient data exports and reports."} />
      </PageSurface>
  ),
});
