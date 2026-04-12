import { createLazyFileRoute, useNavigate } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientRecordQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PatientRecordPageContent } from "../components/patient";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/patients_/$id")({
  component: ProviderPatientDetailPage,
  pendingComponent: ContentSkeleton,
});

function ProviderPatientDetailPage() {
  const { id } = Route.useParams() as { id: string };
  const navigate = useNavigate();
  const { data: record } = useSuspenseQuery(patientRecordQueryOptions(webRuntime, id));

  return (
    <PatientRecordPageContent
      record={record}
      onBack={() => navigate({ to: "/provider/patients" as any, search: {} as any })}
    />
  );
}
