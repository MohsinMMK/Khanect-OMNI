// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/rehabilitation/neuro-rehab")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Neuro rehab"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
