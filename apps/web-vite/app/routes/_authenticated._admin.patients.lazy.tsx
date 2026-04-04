import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { PatientsTable } from "../components/tables/patients-table";

export const Route = createLazyFileRoute("/_authenticated/_admin/patients")({
  component: PatientsPage,
  pendingComponent: ContentSkeleton,
});

function PatientsPage() {
  return <PatientsTable persona="admin" />;
}
