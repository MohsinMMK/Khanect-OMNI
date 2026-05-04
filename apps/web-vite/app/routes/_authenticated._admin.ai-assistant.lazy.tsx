import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { AIChatPanel } from "../components/ai";

export const Route = createLazyFileRoute("/_authenticated/_admin/ai-assistant")({
  component: AIAssistantPage,
  pendingComponent: ContentSkeleton,
});

function AIAssistantPage() {
  return <AIChatPanel />;
}
