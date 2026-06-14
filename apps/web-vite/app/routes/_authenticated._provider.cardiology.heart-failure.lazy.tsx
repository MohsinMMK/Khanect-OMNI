// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/heart-failure")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Heart Failure"} description={"Cardiology Heart Failure records."} />
      </PageSurface>
  ),
});
