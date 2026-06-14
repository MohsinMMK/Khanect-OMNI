// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharma/stock")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Pharmacy Stock"} description={"Stock, batches, expiry, formulary."} />
      </PageSurface>
  ),
});
