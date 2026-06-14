// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/quality/nabh")({
  component: () => (
    <PageSurface>
        <PageHeader title={"NABH Checklists"} description={"NABH accreditation checklists."} />
      </PageSurface>
  ),
});
