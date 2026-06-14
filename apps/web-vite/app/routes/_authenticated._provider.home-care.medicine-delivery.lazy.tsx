// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/home-care/medicine-delivery")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Medicine Delivery"} description={"Track medicine delivery to patients at home."} />
      </PageSurface>
  ),
});
