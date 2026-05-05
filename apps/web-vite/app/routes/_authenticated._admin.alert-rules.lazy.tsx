import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { SmartAlertRules } from "../components/alerts/SmartAlertRules";

export const Route = createLazyFileRoute("/_authenticated/_admin/alert-rules")({
  component: AlertRulesPage,
  pendingComponent: ContentSkeleton,
});

function AlertRulesPage() {
  return <SmartAlertRules />;
}
