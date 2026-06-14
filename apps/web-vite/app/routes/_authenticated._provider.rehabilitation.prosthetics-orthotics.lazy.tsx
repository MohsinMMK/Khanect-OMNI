// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/rehabilitation/prosthetics-orthotics",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Prosthetics orthotics"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
