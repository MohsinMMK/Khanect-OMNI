// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/prescriptions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Prescription Renewals"} description={"Online prescription renewal requests."} />
      </PageSurface>
  ),
});
