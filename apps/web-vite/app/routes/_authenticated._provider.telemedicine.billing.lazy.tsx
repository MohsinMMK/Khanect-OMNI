// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/telemedicine/billing")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Telemedicine Billing"} description={"Billing and payments for telemedicine services."} />
      </PageSurface>
  ),
});
