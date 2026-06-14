// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/echo")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Echo"} description={"Cardiology Echo records."} />
      </PageSurface>
  ),
});
