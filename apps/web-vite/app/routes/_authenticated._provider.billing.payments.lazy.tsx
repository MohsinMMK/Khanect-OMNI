// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/billing/payments")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Payment Gateway"} description={"Razorpay/CCAvenue, UPI integration."} />
      </PageSurface>
  ),
});
