// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/kitchen-inventory")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Kitchen Inventory"} description={"Kitchen stock and supplies."} />
      </PageSurface>
  ),
});
