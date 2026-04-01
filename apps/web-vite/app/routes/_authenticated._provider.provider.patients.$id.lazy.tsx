import { createLazyFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientDetailQueryOptions } from "@khanect/data-layer";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_provider/provider/patients/$id")({
  component: ProviderPatientDetailPage,
});

function ProviderPatientDetailPage() {
  const { id } = Route.useParams() as { id: string };
  const { data: patient } = useSuspenseQuery(patientDetailQueryOptions(webRuntime, id));

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to={"/provider/patients" as any}
          search={{} as any}
          className="text-blue-600 hover:text-blue-800"
        >
          ← Back to Patients
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold">
          {patient.first_name} {patient.last_name}
        </h1>
        <p className="text-gray-500">Patient ID: {patient.id}</p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              Contact Information
            </h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-sm text-gray-500">Phone</dt>
                <dd className="text-sm font-medium">{patient.phone ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Email</dt>
                <dd className="text-sm font-medium">{patient.email ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Address</dt>
                <dd className="text-sm font-medium">{patient.address ?? "-"}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              Medical Information
            </h2>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="text-sm text-gray-500">Date of Birth</dt>
                <dd className="text-sm font-medium">{patient.date_of_birth ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">Gender</dt>
                <dd className="text-sm font-medium">{patient.gender ?? "-"}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-500">ABHA ID</dt>
                <dd className="text-sm font-medium">{patient.abha_id ?? "-"}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
            Emergency Contact
          </h2>
          <p className="mt-3 text-sm">{patient.emergency_contact ?? "-"}</p>
        </div>
      </div>
    </div>
  );
}
