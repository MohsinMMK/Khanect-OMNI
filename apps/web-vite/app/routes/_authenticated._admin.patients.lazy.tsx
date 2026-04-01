import { createLazyFileRoute } from "@tanstack/react-router";
import { PatientsTable } from "../components/tables/patients-table";

export const Route = createLazyFileRoute("/_authenticated/_admin/patients")({
  component: PatientsPage,
});

function PatientsPage() {
  return <PatientsTable persona="admin" />;
}
