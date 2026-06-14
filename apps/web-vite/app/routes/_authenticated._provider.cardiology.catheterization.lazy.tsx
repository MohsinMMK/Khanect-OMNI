// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/catheterization")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Catheterization"} description={"Cardiology Catheterization records."} />
      </PageSurface>
  ),
});
