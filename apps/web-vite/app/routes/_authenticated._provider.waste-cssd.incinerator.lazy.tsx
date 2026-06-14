// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/incinerator")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Incinerator Log"} description={"Burn records and emission tracking."} />
      </PageSurface>
  ),
});
