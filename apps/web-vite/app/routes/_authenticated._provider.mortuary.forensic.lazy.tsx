// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/forensic")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Forensic Cases"} description={"Police cases and custody tracking."} />
      </PageSurface>
  ),
});
