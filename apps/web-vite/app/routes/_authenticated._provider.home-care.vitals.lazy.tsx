// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/vitals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Home Vitals"} description={"Remote vital signs monitoring at home."} />
      </PageSurface>
  ),
});
