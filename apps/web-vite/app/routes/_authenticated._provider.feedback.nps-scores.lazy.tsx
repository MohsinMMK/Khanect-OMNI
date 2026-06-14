// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/nps-scores")({
  component: () => (
    <PageSurface>
        <PageHeader title={"NPS Scores"} description={"Track Net Promoter Score metrics."} />
      </PageSurface>
  ),
});
