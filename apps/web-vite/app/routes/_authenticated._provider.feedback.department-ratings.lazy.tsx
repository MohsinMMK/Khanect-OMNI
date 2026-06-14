// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/department-ratings")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Department Ratings"} description={"View department satisfaction ratings."} />
      </PageSurface>
  ),
});
