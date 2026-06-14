// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/operations/scanning")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Barcode Scanning"} description={"Inventory, patient ID, specimen tracking."} />
      </PageSurface>
  ),
});
