// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/research/ethics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ethics Approval"} description={"Track ethics committee approvals and renewals."} />
      </PageSurface>
  ),
});
