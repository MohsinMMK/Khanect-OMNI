// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/cardiology/arrhythmia")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Arrhythmia"} description={"Cardiology Arrhythmia records."} />
      </PageSurface>
  ),
});
