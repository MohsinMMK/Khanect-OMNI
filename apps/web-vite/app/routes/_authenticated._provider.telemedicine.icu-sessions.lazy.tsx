// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/icu-sessions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Tele-ICU Sessions"} description={"Remote ICU monitoring and consultations."} />
      </PageSurface>
  ),
});
