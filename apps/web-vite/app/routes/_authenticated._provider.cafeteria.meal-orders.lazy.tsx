// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/meal-orders")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Meal Orders"} description={"Patient meal orders and tracking."} />
      </PageSurface>
  ),
});
