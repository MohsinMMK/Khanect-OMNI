// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/inventory")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mortuary Inventory"} description={"Supplies and equipment tracking."} />
      </PageSurface>
  ),
});
