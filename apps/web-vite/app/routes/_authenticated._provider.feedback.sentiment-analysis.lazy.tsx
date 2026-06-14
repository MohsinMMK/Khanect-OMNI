// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";
export const Route = createLazyFileRoute("/_authenticated/_provider/feedback/sentiment-analysis")({
  component: () => (
    <PageSurface>
        <PageHeader title={"Sentiment Analysis"} description={"Analyze patient feedback sentiment."} />
      </PageSurface>
  ),
});
