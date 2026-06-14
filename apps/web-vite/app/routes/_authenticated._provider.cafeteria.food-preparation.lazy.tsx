// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/food-preparation")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Food Preparation"} description={"Food prep and hygiene tracking."} />
      </PageSurface>
  ),
});
