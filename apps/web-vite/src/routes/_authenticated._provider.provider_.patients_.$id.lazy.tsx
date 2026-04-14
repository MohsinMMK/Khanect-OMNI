import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientRecordQueryOptions, patientMedicationsListQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { PatientWorkspace } from "../components/patient/workspace/PatientWorkspace";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/patients_/$id")({
  component: ProviderPatientDetailPage,
  pendingComponent: ContentSkeleton,
});

function ProviderPatientDetailPage() {
  const { id } = Route.useParams() as { id: string };
  const { session } = Route.useRouteContext() as { session: { userId: string } };
  const { data: record } = useSuspenseQuery(patientRecordQueryOptions(webRuntime, id));
  const { data: medsResult } = useSuspenseQuery(patientMedicationsListQueryOptions(webRuntime, id));

  return (
    <PatientWorkspace
      record={record}
      medications={medsResult.medications}
      runtime={webRuntime}
      currentUserId={session.userId}
    />
  );
}
