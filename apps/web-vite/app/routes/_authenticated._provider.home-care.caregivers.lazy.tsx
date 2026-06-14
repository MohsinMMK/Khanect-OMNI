// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/caregivers")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Caregivers"} description={"Manage assigned caregivers for home patients."} />
      </PageSurface>
  ),
});
