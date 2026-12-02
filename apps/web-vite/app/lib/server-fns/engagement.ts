/**
 * Engagement server functions for web-vite (TanStack Start).
 */

import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import * as v from "valibot";
import {
  CreateReminderInputSchema,
  UpdateReminderInputSchema,
  HealthEducationListInputSchema,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";
import {
  fetchHealthTimeline,
  fetchReminders,
  fetchAllReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  fetchHealthEducation,
} from "../server/engagement-data";

// ============================================================================
// Input schemas
// ============================================================================

export const UpdateReminderServerInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
  input: UpdateReminderInputSchema,
});

// ============================================================================
// Server Functions
// ============================================================================

export const getHealthTimelineServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ data }): Promise<any> => {
    return fetchHealthTimeline(data.patientId);
  });

export const getAppointmentRemindersServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ data }): Promise<any> => {
    return fetchReminders(data.patientId);
  });

export const getAllRemindersServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async (): Promise<any> => {
    return fetchAllReminders();
  });

export const createReminderServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(CreateReminderInputSchema, input))
  .handler(async ({ data }): Promise<any> => {
    const reminder = await createReminder(data);
    return { id: reminder.id };
  });

export const updateReminderServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => v.parse(UpdateReminderServerInputSchema, input))
  .handler(async ({ data }): Promise<any> => {
    await updateReminder(data.id, data.input);
    return { success: true };
  });

export const deleteReminderServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("id" in input)) {
      throw new Error("id is required");
    }
    return input as { id: string };
  })
  .handler(async ({ data }): Promise<any> => {
    await deleteReminder(data.id);
    return { success: true };
  });

export const getHealthEducationServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "engagement.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .validator((input: unknown) => {
    return v.parse(HealthEducationListInputSchema, input ?? {});
  })
  .handler(async ({ data }): Promise<any> => {
    return fetchHealthEducation(data);
  });

// ============================================================================
// Query Options
// ============================================================================

export const healthTimelineQueryOptions = (patientId: string) =>
  queryOptions({
    queryKey: ["engagement", "timeline", patientId],
    queryFn: () => getHealthTimelineServerFn({ data: { patientId } }),
    staleTime: 30 * 1000,
  });

export const appointmentRemindersQueryOptions = (patientId: string) =>
  queryOptions({
    queryKey: ["engagement", "reminders", patientId],
    queryFn: () => getAppointmentRemindersServerFn({ data: { patientId } }),
    staleTime: 30 * 1000,
  });

export const allRemindersQueryOptions = () =>
  queryOptions({
    queryKey: ["engagement", "reminders", "all"],
    queryFn: () => getAllRemindersServerFn(),
    staleTime: 30 * 1000,
  });

export const healthEducationQueryOptions = (input: { language?: string; category?: string } = {}) =>
  queryOptions({
    queryKey: ["engagement", "education", input],
    queryFn: () => getHealthEducationServerFn({ data: input }),
    staleTime: 5 * 60 * 1000,
  });
