// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/patient-financing/credit-bureau",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Credit Bureau"} description={"Credit score and bureau reports."} />
      </PageSurface>
  ),
});
