// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/studies")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Research Studies"} description={"Manage clinical trials and research studies."} />
      </PageSurface>
  ),
});
