import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { RemindersManager } from "@/components/engagement/RemindersManager";

export const Route = createLazyFileRoute("/_authenticated/_admin/engagement/reminders")({
  component: RemindersManager,
  pendingComponent: ContentSkeleton,
});
