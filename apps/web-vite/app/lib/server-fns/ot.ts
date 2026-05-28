import { createServerFn } from "@tanstack/react-start";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { encoreFetch } from "@/lib/server/encore-fetch";
import { requireEnv } from "@/lib/env";
import { logAuditEvent } from "./middleware/audit";

const ENCORE_API_BASE = requireEnv(
  "VITE_ENCORE_API_BASE",
  import.meta.env.VITE_ENCORE_API_BASE,
  "http://localhost:4000",
);

export const listOTSchedulesServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "ot.read",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .handler(async () => {
    try {
      const result = await encoreFetch<{
        data: Array<{
          id: string;
          room_name: string;
          schedule_date: string;
          start_time: string;
          end_time: string;
          status: string;
          notes?: string;
        }>;
      }>(ENCORE_API_BASE, `/inpatient/ot/schedules`);
      return result.data;
    } catch {
      return [];
    }
  });

export const createOTScheduleServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "ot.write",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null) throw new Error("Invalid input");
    const data = input as Record<string, unknown>;
    if (!data.room_name || !data.schedule_date || !data.start_time || !data.end_time) {
      throw new Error("Missing required fields");
    }
    return data as {
      room_name: string;
      schedule_date: string;
      start_time: string;
      end_time: string;
      notes?: string;
    };
  })
  .handler(async ({ context, data }) => {
    const ctx = context as TenantFunctionContext;
    try {
      const result = await encoreFetch<{ data: { id: string } }>(
        ENCORE_API_BASE,
        `/inpatient/ot/schedules`,
        {
          method: "POST",
          body: JSON.stringify(data),
        },
      );
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        resource_type: "ot_schedule",
        action: "create_ot_schedule",
        data_categories: ["clinical_record"],
        metadata: { scheduleId: result.data.id },
      });
      return result.data;
    } catch {
      throw new Error("Failed to create OT schedule");
    }
  });

export const listOTEquipmentServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "ot.read",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .handler(async () => {
    try {
      const result = await encoreFetch<{
        data: Array<{
          id: string;
          name: string;
          equipment_type: string;
          status: string;
          maintenance_due?: string;
        }>;
      }>(ENCORE_API_BASE, `/inpatient/ot/equipment`);
      return result.data;
    } catch {
      return [];
    }
  });
