// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/medical-tourism/accommodation")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Accommodation"} description={"Medical tourism accommodation."} />
      </PageSurface>
    ),
  },
);
