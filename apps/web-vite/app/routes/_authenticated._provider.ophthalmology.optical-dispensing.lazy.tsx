// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute(
  "/_authenticated/_provider/ophthalmology/optical-dispensing",
)({
  component: () => (
    <PageSurface>
        <PageHeader title={"Optical Dispensing"} description={"Glasses and optical dispensing records."} />
      </PageSurface>
  ),
});
