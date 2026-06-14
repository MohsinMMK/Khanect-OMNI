// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/load-testing")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Load Testing"} description={"Concurrency, throughput, error rate."} />
      </PageSurface>
  ),
});
