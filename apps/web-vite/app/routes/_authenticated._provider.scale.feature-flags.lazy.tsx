// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/feature-flags")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Feature Flags"} description={"Manage feature flags and rollouts."} />
      </PageSurface>
  ),
});
