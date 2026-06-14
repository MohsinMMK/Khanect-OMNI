// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/consultations")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Telemedicine Consultations"} description={"Video consultations and virtual visits."} />
      </PageSurface>
  ),
});
