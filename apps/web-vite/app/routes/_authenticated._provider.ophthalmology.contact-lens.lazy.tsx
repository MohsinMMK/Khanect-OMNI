// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/contact-lens")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Contact Lens"} description={"Contact lens fittings and prescriptions."} />
      </PageSurface>
  ),
});
