// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/cancer-registry")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cancer registry"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
