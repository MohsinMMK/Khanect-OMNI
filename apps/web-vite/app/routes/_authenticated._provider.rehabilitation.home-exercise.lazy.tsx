// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/rehabilitation/home-exercise")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Home exercise"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
