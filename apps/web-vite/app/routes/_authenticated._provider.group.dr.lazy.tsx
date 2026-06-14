// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/dr")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Disaster Recovery"} description={"Regional DR, backup, replication."} />
      </PageSurface>
  ),
});
