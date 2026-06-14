// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/compliance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Compliance Reporting"} description={"Compliance and audit reports."} />
      </PageSurface>
  ),
});
