import { createLazyFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { patientsListQueryOptions, staffListQueryOptions } from "@khanect/data-layer";
import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";

import { InpatientOverviewCard, type InpatientOverviewDatum } from "../components/dashboard/InpatientOverviewCard";
import { createWebRuntime } from "../lib/data-layer/runtime";

const webRuntime = createWebRuntime();

export const Route = createLazyFileRoute("/_authenticated/_admin/dashboard")({
  component: DashboardPage,
});

const PATIENT_DATA = [
  { month: "Oct", value: 80 },
  { month: "Nov", value: 90 },
  { month: "Dec", value: 102 },
  { month: "Jan", value: 118 },
  { month: "Feb", value: 95 },
  { month: "Mar", value: 140 },
] satisfies InpatientOverviewDatum[];

function DashboardPage() {
  const { data: patientsResult } = useSuspenseQuery(patientsListQueryOptions(webRuntime));
  const { data: staffResult } = useSuspenseQuery(staffListQueryOptions(webRuntime));

  return (
    <div className="flex flex-col gap-6 p-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Admin Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Real-time hospital operations at a glance.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Total Patients</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{patientsResult?.patients.length ?? 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Total Staff</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">{staffResult?.staff.length ?? 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Bed Availability</CardTitle></CardHeader>
          <CardContent><p className="text-3xl font-bold">68 / 120</p></CardContent>
        </Card>
      </div>

      <InpatientOverviewCard data={PATIENT_DATA} />
    </div>
  );
}
