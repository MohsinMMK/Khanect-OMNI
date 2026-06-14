// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/holter")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Holter"} description={"Cardiology Holter records."} />
      </PageSurface>
  ),
});
