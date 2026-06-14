// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/hr/recruitment")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Recruitment"} description={"Job postings and candidate tracking."} />
      </PageSurface>
  ),
});
