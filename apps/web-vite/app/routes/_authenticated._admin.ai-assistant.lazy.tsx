import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AIChatPanel } from "../components/ai";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/ai-assistant")({
  component: AIAssistantPage,
  pendingComponent: ContentSkeleton,
});

function AIAssistantPage() {
  return (
    <PageSurface className="min-h-0 flex-1">
      <PageHeader
        title="AI Assistant"
        description="Ask questions and get supervised operational support."
      />
      <AIChatPanel showHeader={false} />
    </PageSurface>
  );
}
