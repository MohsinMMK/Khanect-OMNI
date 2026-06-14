// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/launch/e2e")({
  component: () => (
    <PageSurface>
        <PageHeader title={"E2E Testing Suite"} description={"Playwright test results, coverage, failures."} />
      </PageSurface>
  ),
});
