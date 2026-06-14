// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/document-versions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Document Versions"} description={"Manage document versioning and history."} />
      </PageSurface>
  ),
});
