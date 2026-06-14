// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/portal/consents")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Consents"} description={"Patient consent management."} />
      </PageSurface>
  ),
});
