// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/mass-casualty")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mass Casualty"} description={"Coordinate mass casualty incidents."} />
      </PageSurface>
  ),
});
