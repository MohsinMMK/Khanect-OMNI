// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/analytics/occupancy")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Predictive Occupancy"} description={"Bed occupancy forecasts and predictions."} />
      </PageSurface>
  ),
});
