// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/oral-pathology")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Oral Pathology"} description={"Manage oral pathology cases."} />
      </PageSurface>
  ),
});
