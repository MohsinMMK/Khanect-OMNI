// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/staff")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mortuary Staff"} description={"Staff records and qualifications."} />
      </PageSurface>
  ),
});
