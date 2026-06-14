// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/oral-surgery")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Oral Surgery"} description={"Manage oral surgery procedures."} />
      </PageSurface>
  ),
});
