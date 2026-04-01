import { createLazyFileRoute } from "@tanstack/react-router";
import { PatientsTable } from "../components/tables/patients-table";

export const Route = createLazyFileRoute("/_authenticated/_provider/provider/patients")({
  component: ProviderPatientsPage,
});

function ProviderPatientsPage() {
  return <PatientsTable persona="provider" />;
}
