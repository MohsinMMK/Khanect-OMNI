// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/regulatory")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Regulatory Submissions"} description={"Track regulatory submissions and approvals."} />
      </PageSurface>
  ),
});
