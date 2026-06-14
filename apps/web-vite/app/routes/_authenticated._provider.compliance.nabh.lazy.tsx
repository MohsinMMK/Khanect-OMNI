// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/nabh")({
  component: () => (
    <PageSurface>
        <PageHeader title={"NABH Documentation"} description={"Manage NABH compliance documentation."} />
      </PageSurface>
  ),
});
