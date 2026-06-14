// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/retinal-imaging")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Retinal Imaging"} description={"Retinal scans and imaging reports."} />
      </PageSurface>
    ),
  },
);
