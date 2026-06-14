// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/packages")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Packages"} description={"Medical tourism packages."} />
      </PageSurface>
  ),
});
