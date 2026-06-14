// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/consent")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Informed Consent"} description={"Manage informed consent documents and status."} />
      </PageSurface>
  ),
});
