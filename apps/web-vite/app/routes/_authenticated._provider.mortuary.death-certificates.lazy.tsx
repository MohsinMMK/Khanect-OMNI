// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/death-certificates")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Death Certificates"} description={"Certificate issuance and records."} />
      </PageSurface>
  ),
});
