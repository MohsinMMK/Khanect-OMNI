// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/dental/endodontics")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Endodontics"} description={"Manage root canal treatments."} />
      </PageSurface>
  ),
});
