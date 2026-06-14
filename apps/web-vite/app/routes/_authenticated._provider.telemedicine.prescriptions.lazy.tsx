// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/prescriptions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Telemedicine Prescriptions"} description={"Digital prescriptions from teleconsultations."} />
      </PageSurface>
  ),
});
