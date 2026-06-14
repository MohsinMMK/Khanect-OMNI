// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/skills")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Skill Matrix"} description={"Employee skills and certifications."} />
      </PageSurface>
  ),
});
