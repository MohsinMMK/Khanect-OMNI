// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/grants")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Grants"} description={"Track research grants and funding."} />
      </PageSurface>
  ),
});
