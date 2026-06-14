// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/audit-schedule")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Audit Schedule"} description={"Manage compliance audit schedule."} />
      </PageSurface>
  ),
});
