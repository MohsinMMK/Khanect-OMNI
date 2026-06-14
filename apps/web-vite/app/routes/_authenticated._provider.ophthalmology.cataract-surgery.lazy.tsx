// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/ophthalmology/cataract-surgery",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cataract Surgery"} description={"Cataract surgery scheduling and outcomes."} />
      </PageSurface>
  ),
});
