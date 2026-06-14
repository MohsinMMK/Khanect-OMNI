// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/loans")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Loans"} description={"Patient loan management."} />
      </PageSurface>
  ),
});
