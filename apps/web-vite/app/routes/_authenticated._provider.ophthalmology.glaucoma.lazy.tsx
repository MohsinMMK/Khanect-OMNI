// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/glaucoma")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Glaucoma Monitoring"} description={"Glaucoma patient monitoring and care plans."} />
      </PageSurface>
  ),
});
