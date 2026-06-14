// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/referrals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Digital Referrals"} description={"Telemedicine referrals and transfers."} />
      </PageSurface>
  ),
});
