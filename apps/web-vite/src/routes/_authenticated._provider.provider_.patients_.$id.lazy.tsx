import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientDetailQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";
import { buttonVariants } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider_/patients_/$id")({
  component: ProviderPatientDetailPage,
  pendingComponent: ContentSkeleton,
});

function ProviderPatientDetailPage() {
  const { id } = Route.useParams() as { id: string };
  const { data: patient } = useSuspenseQuery(patientDetailQueryOptions(webRuntime, id));

  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex items-center gap-4">
        <Link
          to={"/provider/patients" as any}
          search={{} as any}
          className={buttonVariants({ variant: "link" })}
        >
          ← Back to Patients
        </Link>
      </div>

      <Card>
        <CardContent className="p-6">
        <h1 className="text-2xl font-semibold">
          {patient.first_name} {patient.last_name}
        </h1>
        <p className="text-muted-foreground">Patient ID: {patient.id}</p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Contact Information
            </h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-sm text-muted-foreground">Phone</dt>
                <dd className="text-sm font-medium">{patient.phone ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="text-sm font-medium">{patient.email ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Address</dt>
                <dd className="text-sm font-medium">{patient.address ?? "-"}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
              Medical Information
            </h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-sm text-muted-foreground">Date of Birth</dt>
                <dd className="text-sm font-medium">{patient.date_of_birth ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Gender</dt>
                <dd className="text-sm font-medium">{patient.gender ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">ABHA ID</dt>
                <dd className="text-sm font-medium">{patient.abha_id ?? "-"}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Emergency Contact
          </h2>
          <p className="mt-3 text-sm">{patient.emergency_contact ?? "-"}</p>
        </div>
        </CardContent>
      </Card>
    </div>
  );
}
