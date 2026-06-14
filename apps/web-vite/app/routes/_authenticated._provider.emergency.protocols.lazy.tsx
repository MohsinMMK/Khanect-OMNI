// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/emergency/protocols")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Protocols"} description={"Emergency protocols and procedures."} />
      </PageSurface>
  ),
});
