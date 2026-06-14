// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/pharmacy-auto/validation")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Prescription Validation"} description={"Prescription validation logs."} />
      </PageSurface>
  ),
});
