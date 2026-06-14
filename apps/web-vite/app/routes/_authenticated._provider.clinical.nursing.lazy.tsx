// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/clinical/nursing")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Nursing Documentation"} description={"MAR, intake/output, shift notes."} />
      </PageSurface>
  ),
});
