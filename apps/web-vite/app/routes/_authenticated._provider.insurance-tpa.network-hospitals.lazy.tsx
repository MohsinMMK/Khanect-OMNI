// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/insurance-tpa/network-hospitals",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Network Hospitals"} description={"TPA network hospital directory."} />
      </PageSurface>
  ),
});
