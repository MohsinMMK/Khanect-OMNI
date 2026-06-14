// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/ophthalmology/eye-exams")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Eye Exams"} description={"Eye examination records and findings."} />
      </PageSurface>
  ),
});
