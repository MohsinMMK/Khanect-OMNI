// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/cornea-clinic")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cornea Clinic"} description={"Cornea clinic consultations and procedures."} />
      </PageSurface>
  ),
});
