// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/low-vision")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Low Vision"} description={"Low vision rehabilitation and aids."} />
      </PageSurface>
  ),
});
