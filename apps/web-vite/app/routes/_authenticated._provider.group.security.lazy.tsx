// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/security")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Group Security"} description={"Group-wide audit, threat detection."} />
      </PageSurface>
  ),
});
