// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/survey-responses")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Survey Responses"} description={"View and analyze survey responses."} />
      </PageSurface>
  ),
});
