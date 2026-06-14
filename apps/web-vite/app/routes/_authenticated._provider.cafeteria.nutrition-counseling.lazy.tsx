// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/cafeteria/nutrition-counseling",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Nutrition Counseling"} description={"Nutrition counseling sessions."} />
      </PageSurface>
  ),
});
