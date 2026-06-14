// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/recovery-tracking")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Recovery Tracking"} description={"Monitor patient recovery progress at home."} />
      </PageSurface>
  ),
});
