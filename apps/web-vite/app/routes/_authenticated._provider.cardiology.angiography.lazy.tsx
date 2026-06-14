// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/angiography")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Angiography"} description={"Cardiology Angiography records."} />
      </PageSurface>
  ),
});
