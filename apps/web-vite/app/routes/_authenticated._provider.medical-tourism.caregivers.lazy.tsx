// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/caregivers")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Caregivers"} description={"Medical tourism caregivers."} />
      </PageSurface>
  ),
});
