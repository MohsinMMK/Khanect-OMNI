// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/compounding")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Compounding"} description={"Compounding batches and formulas."} />
      </PageSurface>
  ),
});
