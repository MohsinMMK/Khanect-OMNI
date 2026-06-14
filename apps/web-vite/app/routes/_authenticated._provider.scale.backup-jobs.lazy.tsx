// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/scale/backup-jobs")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Backup Jobs"} description={"Manage backup jobs and schedules."} />
      </PageSurface>
  ),
});
