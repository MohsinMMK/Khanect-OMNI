// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/oncology/stem-cell-transplant")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Stem cell transplant"} description={"Oncology domain."} />
      </PageSurface>
    ),
  },
);
