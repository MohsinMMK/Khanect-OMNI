// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/periodontics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Periodontics"} description={"Manage gum and periodontal care."} />
      </PageSurface>
  ),
});
