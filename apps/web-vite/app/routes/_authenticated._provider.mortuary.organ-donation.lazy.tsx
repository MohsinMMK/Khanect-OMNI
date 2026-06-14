// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/mortuary/organ-donation")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Organ Donation"} description={"Donor consent and retrieval tracking."} />
      </PageSurface>
  ),
});
