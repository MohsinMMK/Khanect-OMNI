import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PatientsTable } from "../components/tables/patients-table";

export const Route = createLazyFileRoute("/_authenticated/_provider/provider/patients")({
  component: ProviderPatientsPage,
  pendingComponent: ContentSkeleton,
});

function ProviderPatientsPage() {
  return <PatientsTable persona="provider" />;
}
