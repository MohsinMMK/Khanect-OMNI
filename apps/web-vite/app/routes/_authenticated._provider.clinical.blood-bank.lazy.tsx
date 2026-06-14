// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/blood-bank")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Blood Bank"} description={"Inventory, cross-match, transfusion logs."} />
      </PageSurface>
  ),
});
