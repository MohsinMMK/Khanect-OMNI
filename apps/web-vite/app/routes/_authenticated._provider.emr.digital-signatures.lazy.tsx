// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/digital-signatures")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Digital Signatures"} description={"Manage digital signatures and document signing."} />
      </PageSurface>
  ),
});
