// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/group/transfers")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Cross-hospital Transfers"} description={"Referrals, transfer requests, medical records."} />
      </PageSurface>
  ),
});
