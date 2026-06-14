// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/marketing/referrals")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Referrals"} description={"Track referrals and rewards."} />
      </PageSurface>
  ),
});
