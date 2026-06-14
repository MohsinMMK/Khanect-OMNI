// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/waste-cssd/sterility-indicators",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Sterility Indicators"} description={"Biological and chemical indicator tracking."} />
      </PageSurface>
  ),
});
