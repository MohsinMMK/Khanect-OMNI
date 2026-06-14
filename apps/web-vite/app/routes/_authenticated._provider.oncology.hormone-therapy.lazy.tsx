// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/hormone-therapy")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Hormone therapy"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
