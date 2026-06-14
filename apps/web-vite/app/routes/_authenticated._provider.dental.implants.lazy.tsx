// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/implants")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Dental Implants"} description={"Manage dental implant procedures."} />
      </PageSurface>
  ),
});
