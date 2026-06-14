// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/rehabilitation/speech-therapy")(
  {
    component: () => (
      <PageSurface>
        <PageHeader title={"Speech therapy"} description={"Rehabilitation domain."} />
      </PageSurface>
    ),
  },
);
