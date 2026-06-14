// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/home-care/medication-adherence",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Medication Adherence"} description={"Track medication adherence for home patients."} />
      </PageSurface>
  ),
});
