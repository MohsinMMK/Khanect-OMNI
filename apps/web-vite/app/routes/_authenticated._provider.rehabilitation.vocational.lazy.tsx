// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/rehabilitation/vocational")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Vocational"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
