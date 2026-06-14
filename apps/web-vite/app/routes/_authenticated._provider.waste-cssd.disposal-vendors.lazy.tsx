// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/disposal-vendors")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Disposal Vendors"} description={"Vendor contracts and compliance."} />
      </PageSurface>
  ),
});
