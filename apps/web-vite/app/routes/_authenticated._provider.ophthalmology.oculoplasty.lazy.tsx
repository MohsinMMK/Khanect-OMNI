// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/oculoplasty")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Oculoplasty"} description={"Oculoplastic surgery records and planning."} />
      </PageSurface>
  ),
});
