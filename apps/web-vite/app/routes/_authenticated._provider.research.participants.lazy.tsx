// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/participants")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Research Participants"} description={"Track study participants and enrollment."} />
      </PageSurface>
  ),
});
