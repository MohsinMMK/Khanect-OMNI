// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/chemo-protocols")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Chemo protocols"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
