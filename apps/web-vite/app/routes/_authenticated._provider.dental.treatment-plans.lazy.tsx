// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/treatment-plans")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Treatment Plans"} description={"Manage dental treatment plans."} />
      </PageSurface>
  ),
});
