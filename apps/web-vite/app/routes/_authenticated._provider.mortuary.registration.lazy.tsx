// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/registration")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Mortuary Registration"} description={"Deceased admission and tracking."} />
      </PageSurface>
  ),
});
