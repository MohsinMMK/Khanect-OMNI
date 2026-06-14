// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/chaos")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Chaos Engineering"} description={"Fault injection, resilience tests."} />
      </PageSurface>
  ),
});
