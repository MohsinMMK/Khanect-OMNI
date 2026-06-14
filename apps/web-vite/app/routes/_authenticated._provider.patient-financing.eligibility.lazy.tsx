// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/patient-financing/eligibility")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Eligibility"} description={"Financing eligibility checks."} />
      </PageSurface>
    ),
  },
);
