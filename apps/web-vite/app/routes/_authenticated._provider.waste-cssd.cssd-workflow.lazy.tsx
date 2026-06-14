// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/waste-cssd/cssd-workflow")({
  component: () => (
    <PageSurface>
        <PageHeader title={"CSSD Workflow"} description={"Instrument cleaning and sterilization workflow."} />
      </PageSurface>
  ),
});
