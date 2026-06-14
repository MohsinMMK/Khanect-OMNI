// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/visual-acuity")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Visual Acuity"} description={"Visual acuity tests and prescriptions."} />
      </PageSurface>
  ),
});
