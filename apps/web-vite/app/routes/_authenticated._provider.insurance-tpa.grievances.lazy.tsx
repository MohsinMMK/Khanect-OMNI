// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/insurance-tpa/grievances")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Grievances"} description={"Patient and provider grievances."} />
      </PageSurface>
  ),
});
