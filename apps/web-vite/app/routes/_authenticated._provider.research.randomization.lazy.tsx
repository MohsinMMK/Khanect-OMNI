// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/randomization")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Randomization"} description={"Manage patient randomization and arm assignments."} />
      </PageSurface>
  ),
});
