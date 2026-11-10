// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardPanel, Button, Badge } from "@khanect/ui";
import { PrinterIcon } from "lucide-react";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_provider/discharge/$id")({
  component: DischargeSummaryPage,
});

interface DischargeSummary {
  id: string;
  patient_id: string;
  admission_id: string;
  admission_diagnosis: string;
  discharge_diagnosis: string;
  discharge_notes?: string;
  follow_up_instructions?: string;
  admitted_at: string;
  discharged_at?: string;
  vitals: Array<{
    recorded_at: string;
    temperature_c?: number;
    pulse_bpm?: number;
    systolic_bp?: number;
    diastolic_bp?: number;
    oxygen_saturation_pct?: number;
    respiratory_rate_bpm?: number;
  }>;
  medications: Array<{
    name: string;
    dosage?: string;
    frequency?: string;
    route?: string;
    instructions?: string;
  }>;
  diagnoses: Array<{
    label: string;
    code?: string;
    status: string;
  }>;
}

function DischargeSummaryPage() {
  const { id } = Route.useParams();
  const [summary, setSummary] = useState<DischargeSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(false);
    setSummary({
      id,
      patient_id: "p-1",
      admission_id: "a-1",
      admission_diagnosis: "Acute Appendicitis",
      discharge_diagnosis: "Post-operative recovery, appendectomy",
      discharge_notes: "Patient recovered well. Wound healing normally.",
      follow_up_instructions: "Review in 7 days. Keep wound dry.",
      admitted_at: "2026-05-01T08:00:00Z",
      discharged_at: "2026-05-05T10:00:00Z",
      vitals: [
        {
          recorded_at: "2026-05-05T06:00:00Z",
          temperature_c: 37.0,
          pulse_bpm: 72,
          systolic_bp: 120,
          diastolic_bp: 80,
          oxygen_saturation_pct: 98,
          respiratory_rate_bpm: 16,
        },
      ],
      medications: [
        {
          name: "Paracetamol",
          dosage: "500mg",
          frequency: "TDS",
          route: "Oral",
          instructions: "Take after food",
        },
      ],
      diagnoses: [{ label: "Acute Appendicitis", code: "K35", status: "resolved" }],
    });
  }, [id]);

  const printSummary = () => {
    window.open(`/inpatient/discharge-summaries/${id}/html`, "_blank");
  };

  if (loading) {
    return (
      <PageSurface className="mx-auto max-w-3xl">
        <div className="flex h-64 items-center justify-center">
          <div className="text-muted-foreground">Loading discharge summary...</div>
        </div>
      </PageSurface>
    );
  }

  if (!summary) {
    return (
      <PageSurface className="mx-auto max-w-3xl">
        <div className="flex h-64 items-center justify-center">
          <div className="text-muted-foreground">Discharge summary not found.</div>
        </div>
      </PageSurface>
    );
  }

  return (
    <PageSurface className="mx-auto max-w-3xl">
      <PageHeader
        title="Discharge Summary"
        description={`Admission ${summary.admission_id}`}
        actions={
          <Button variant="outline" size="sm" onClick={printSummary}>
            <PrinterIcon data-icon="inline-start" />
            Print
          </Button>
        }
      />

      <Card className="shadow-xs">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Episode Details</CardTitle>
        </CardHeader>
        <CardPanel className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Admitted</span>
            <span>{new Date(summary.admitted_at).toLocaleDateString()}</span>
          </div>
          {summary.discharged_at && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Discharged</span>
              <span>{new Date(summary.discharged_at).toLocaleDateString()}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Admission Diagnosis</span>
            <span>{summary.admission_diagnosis}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Discharge Diagnosis</span>
            <span>{summary.discharge_diagnosis}</span>
          </div>
        </CardPanel>
      </Card>

      {summary.diagnoses.length > 0 && (
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Diagnoses</CardTitle>
          </CardHeader>
          <CardPanel>
            <div className="flex flex-col gap-2">
              {summary.diagnoses.map((d, i) => (
                <div key={i} className="flex items-center justify-between text-sm">
                  <span>{d.label}</span>
                  <Badge
                    variant={d.status === "active" ? "outline" : "secondary"}
                    className="capitalize"
                  >
                    {d.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardPanel>
        </Card>
      )}

      {summary.vitals.length > 0 && (
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Latest Vitals</CardTitle>
          </CardHeader>
          <CardPanel>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
              {summary.vitals.slice(0, 1).map((v, i) => (
                <div key={i} className="flex flex-col gap-1 text-sm">
                  {v.temperature_c && (
                    <div>
                      <span className="text-muted-foreground">Temp:</span> {v.temperature_c}°C
                    </div>
                  )}
                  {v.pulse_bpm && (
                    <div>
                      <span className="text-muted-foreground">Pulse:</span> {v.pulse_bpm} bpm
                    </div>
                  )}
                  {v.systolic_bp && v.diastolic_bp && (
                    <div>
                      <span className="text-muted-foreground">BP:</span> {v.systolic_bp}/
                      {v.diastolic_bp}
                    </div>
                  )}
                  {v.oxygen_saturation_pct && (
                    <div>
                      <span className="text-muted-foreground">SpO2:</span> {v.oxygen_saturation_pct}
                      %
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardPanel>
        </Card>
      )}

      {summary.medications.length > 0 && (
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Medications on Discharge</CardTitle>
          </CardHeader>
          <CardPanel>
            <div className="flex flex-col gap-2">
              {summary.medications.map((m, i) => (
                <div key={i} className="text-sm">
                  <div className="font-medium">{m.name}</div>
                  <div className="text-muted-foreground">
                    {m.dosage} · {m.frequency} · {m.route}
                  </div>
                  {m.instructions && (
                    <div className="mt-0.5 text-xs text-muted-foreground">{m.instructions}</div>
                  )}
                </div>
              ))}
            </div>
          </CardPanel>
        </Card>
      )}

      {summary.discharge_notes && (
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Discharge Notes</CardTitle>
          </CardHeader>
          <CardPanel>
            <p className="text-sm text-muted-foreground">{summary.discharge_notes}</p>
          </CardPanel>
        </Card>
      )}

      {summary.follow_up_instructions && (
        <Card className="shadow-xs">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Follow-up Instructions</CardTitle>
          </CardHeader>
          <CardPanel>
            <p className="text-sm text-muted-foreground">{summary.follow_up_instructions}</p>
          </CardPanel>
        </Card>
      )}
    </PageSurface>
  );
}
