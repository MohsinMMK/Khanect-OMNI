// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/billing")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Billing"} description={"Medical tourism billing."} />
      </PageSurface>
  ),
});
