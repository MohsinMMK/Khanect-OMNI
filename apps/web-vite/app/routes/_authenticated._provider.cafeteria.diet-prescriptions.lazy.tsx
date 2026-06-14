// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cafeteria/diet-prescriptions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Diet Prescriptions"} description={"Dietary prescriptions and plans."} />
      </PageSurface>
  ),
});
