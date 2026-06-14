// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/training")({
  component: () => (
    <PageSurface>
        <PageHeader title={"CSSD Staff Training"} description={"Training records and competency assessments."} />
      </PageSurface>
  ),
});
