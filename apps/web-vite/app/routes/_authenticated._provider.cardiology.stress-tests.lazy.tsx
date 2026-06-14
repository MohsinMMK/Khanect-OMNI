// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/stress-tests")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Stress Tests"} description={"Cardiology Stress Tests records."} />
      </PageSurface>
  ),
});
