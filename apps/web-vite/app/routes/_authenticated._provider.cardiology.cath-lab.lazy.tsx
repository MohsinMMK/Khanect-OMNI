// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/cath-lab")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cath Lab"} description={"Cardiology Cath Lab records."} />
      </PageSurface>
  ),
});
