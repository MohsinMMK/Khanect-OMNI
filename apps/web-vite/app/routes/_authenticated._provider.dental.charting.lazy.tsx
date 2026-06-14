// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/charting")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dental Charting"} description={"Manage dental charts and tooth conditions."} />
      </PageSurface>
  ),
});
