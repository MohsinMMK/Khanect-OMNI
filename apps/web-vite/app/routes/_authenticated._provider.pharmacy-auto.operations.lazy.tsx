// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/operations")({
  component: () => (
    <PageSurface>
        <PageHeader title={"24/7 Operations"} description={"Pharmacy shift operations."} />
      </PageSurface>
  ),
});
