// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/rehabilitation/functional-outcomes",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Functional outcomes"} description={"Rehabilitation domain."} />
      </PageSurface>
  ),
});
