// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/dietary")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dietary Management"} description={"Diet orders and meal plans."} />
      </PageSurface>
  ),
});
