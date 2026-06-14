// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/ecg")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Ecg"} description={"Cardiology Ecg records."} />
      </PageSurface>
  ),
});
