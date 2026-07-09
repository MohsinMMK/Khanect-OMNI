import { createServerFn } from "@tanstack/react-start";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { encoreFetch } from "@/lib/server/encore-fetch";
import { createRequestSupabaseServerClient } from "@/lib/supabase/request.server";
import { logAuditEvent } from "./middleware/audit";

export interface IcuBedData {
  id: string;
  bedNumber: string;
  patientName: string | null;
  vitals: {
    hr: number | null;
    bp: string | null;
    spo2: number | null;
    rr: number | null;
    temp: number | null;
  };
  alarm: "critical" | "warning" | "none";
}

export interface IcuAlarm {
  id: string;
  patientId: string;
  vitalType: string;
  vitalValue: number;
  thresholdValue: number | null;
  thresholdType: string;
  severity: string;
  status: string;
  createdAt: string;
}

export const listIcuBedsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "inpatient.icu.view",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .handler(async ({ context }) => {
    const ctx = context as TenantFunctionContext;
    const supabase = await createRequestSupabaseServerClient();

    // ward_type lives on wards, not beds — inner join so PostgREST can filter it.
    const { data: beds, error } = await supabase
      .from("beds")
      .select("id, bed_number, status, patient_id, ward_id, wards!inner(name, ward_type)")
      .eq("tenant_id", ctx.tenantId)
      .in("wards.ward_type", ["icu", "nicu", "picu", "hdu"]);

    if (error || !beds) {
      if (import.meta.env.DEV && error) {
        console.error("[icu] listIcuBeds query failed:", error.message, error);
      }
      return [] as IcuBedData[];
    }

    const patientIds = beds
      .filter((b: { patient_id: string | null }) => b.patient_id)
      .map((b: { patient_id: string }) => b.patient_id);

    const { data: patients } = await supabase
      .from("patients")
      .select("id, first_name, last_name")
      .in("id", patientIds)
      .eq("tenant_id", ctx.tenantId);

    const patientMap = new Map(
      (patients ?? []).map((p: { id: string; first_name: string; last_name: string }) => [
        p.id,
        `${p.first_name} ${p.last_name}`,
      ]),
    );

    const { data: vitals } = await supabase
      .from("patient_vitals")
      .select(
        "patient_id, pulse_bpm, systolic_bp, diastolic_bp, oxygen_saturation_pct, respiratory_rate_bpm, temperature_c",
      )
      .in("patient_id", patientIds)
      .eq("tenant_id", ctx.tenantId)
      .order("recorded_at", { ascending: false });

    const latestVitals = new Map<
      string,
      {
        pulse_bpm: number | null;
        systolic_bp: number | null;
        diastolic_bp: number | null;
        oxygen_saturation_pct: number | null;
        respiratory_rate_bpm: number | null;
        temperature_c: number | null;
      }
    >();
    for (const v of vitals ?? []) {
      if (!latestVitals.has(v.patient_id)) {
        latestVitals.set(v.patient_id, v);
      }
    }

    const { data: alarms } = await supabase
      .from("icu_alarms")
      .select("patient_id, severity")
      .eq("tenant_id", ctx.tenantId)
      .eq("status", "active")
      .in("patient_id", patientIds);

    const alarmSeverity = new Map<string, string>();
    for (const a of alarms ?? []) {
      if (!alarmSeverity.has(a.patient_id) || a.severity === "critical") {
        alarmSeverity.set(a.patient_id, a.severity);
      }
    }

    return beds.map((bed: { id: string; bed_number: string; patient_id: string | null }) => {
      const patientName = bed.patient_id ? (patientMap.get(bed.patient_id) ?? null) : null;
      const vital = bed.patient_id ? latestVitals.get(bed.patient_id) : null;
      const alarm = bed.patient_id
        ? ((alarmSeverity.get(bed.patient_id) as IcuBedData["alarm"]) ?? "none")
        : "none";

      return {
        id: bed.id,
        bedNumber: bed.bed_number,
        patientName,
        vitals: {
          hr: vital?.pulse_bpm ?? null,
          bp:
            vital?.systolic_bp && vital?.diastolic_bp
              ? `${vital.systolic_bp}/${vital.diastolic_bp}`
              : null,
          spo2: vital?.oxygen_saturation_pct ?? null,
          rr: vital?.respiratory_rate_bpm ?? null,
          temp: vital?.temperature_c ?? null,
        },
        alarm,
      };
    });
  });

export const listIcuAlarmsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "inpatient.icu.alarms.view",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .handler(async () => {
    try {
      const result = await encoreFetch<{
        data: Array<{
          id: string;
          patient_id: string;
          vital_type: string;
          vital_value: number;
          threshold_value?: number;
          threshold_type: string;
          severity: string;
          status: string;
          created_at: string;
        }>;
      }>("/inpatient/icu/alarms");
      return result.data.map((alarm) => ({
        id: alarm.id,
        patientId: alarm.patient_id,
        vitalType: alarm.vital_type,
        vitalValue: alarm.vital_value,
        thresholdValue: alarm.threshold_value ?? null,
        thresholdType: alarm.threshold_type,
        severity: alarm.severity,
        status: alarm.status,
        createdAt: alarm.created_at,
      }));
    } catch {
      return [] as IcuAlarm[];
    }
  });

export const acknowledgeAlarmServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "inpatient.icu.alarms.acknowledge",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null) throw new Error("Invalid input");
    const data = input as { id?: string; notes?: string };
    if (!data.id) throw new Error("Alarm ID required");
    return { id: data.id, notes: data.notes ?? "" };
  })
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    try {
      const result = await encoreFetch<{ data: { id: string; status: string } }>(
        `/inpatient/icu/alarms/${encodeURIComponent(data.id)}/acknowledge`,
        {
          method: "POST",
          body: JSON.stringify({ notes: data.notes }),
        },
      );
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        resource_type: "icu_alarm",
        action: "acknowledge_alarm",
        data_categories: ["clinical_record"],
        metadata: { alarmId: data.id },
      });
      return result.data;
    } catch {
      throw new Error("Failed to acknowledge alarm");
    }
  });
