// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/lab-orders")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Lab Orders"} description={"Manage dental lab orders."} />
      </PageSurface>
  ),
});
