// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/accreditation")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Accreditation Docs"} description={"Manage accreditation documentation."} />
      </PageSurface>
  ),
});
