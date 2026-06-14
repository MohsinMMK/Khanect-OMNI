// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emr/care-transitions")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Care Transitions"} description={"Track patient care transitions and handoffs."} />
      </PageSurface>
  ),
});
