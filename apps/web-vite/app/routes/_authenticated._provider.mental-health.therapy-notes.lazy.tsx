// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mental-health/therapy-notes")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Therapy notes"} description={"Mental health domain."} />
      </PageSurface>
  ),
});
