// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/palliative-care")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Palliative care"} description={"Oncology domain."} />
      </PageSurface>
  ),
});
