// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/performance")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Performance Benchmarking"} description={"Core Web Vitals, TTI, API latency."} />
      </PageSurface>
  ),
});
