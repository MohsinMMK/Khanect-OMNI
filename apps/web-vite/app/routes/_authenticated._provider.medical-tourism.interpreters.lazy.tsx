// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/interpreters")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Interpreters"} description={"Medical tourism interpreters."} />
      </PageSurface>
  ),
});
