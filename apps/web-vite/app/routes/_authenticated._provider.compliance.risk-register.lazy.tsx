// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/compliance/risk-register")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Risk Register"} description={"Manage compliance risk register."} />
      </PageSurface>
  ),
});
