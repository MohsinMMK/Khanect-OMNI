// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/orthopedics/physio")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Physio Integration"} />
      </PageSurface>
  ),
});
