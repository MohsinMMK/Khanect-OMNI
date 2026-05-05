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
  type HealthTimelineResponse,
  type ReminderListResponse,
  type HealthEducationListResponse,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
} from "./middleware";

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
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ data }): Promise<HealthTimelineResponse> => {
    // TODO(v0.8): Replace with real query to health_timeline_events table — backend service pending
    console.warn("[ENGAGEMENT] getHealthTimelineServerFn uses mock data — backend pending");
    return {
      patient_id: data.patientId,
      events: [
        {
          id: "550e8400-e29b-41d4-a716-446655440001",
          patient_id: data.patientId,
          type: "visit",
          date: new Date().toISOString(),
          title: "General Consultation",
          description: "Routine checkup with Dr. Sharma",
          metadata: { doctor: "Dr. Sharma", department: "General Medicine" },
          created_at: new Date().toISOString(),
        },
        {
          id: "550e8400-e29b-41d4-a716-446655440002",
          patient_id: data.patientId,
          type: "lab_result",
          date: new Date(Date.now() - 86400000).toISOString(),
          title: "Blood Test Results",
          description: "CBC panel completed",
          metadata: { panel: "CBC", status: "normal" },
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
    };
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
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("patientId" in input)) {
      throw new Error("patientId is required");
    }
    return input as { patientId: string };
  })
  .handler(async ({ data }): Promise<ReminderListResponse> => {
    return {
      reminders: [
        {
          id: "550e8400-e29b-41d4-a716-446655440003",
          patient_id: data.patientId,
          appointment_id: "550e8400-e29b-41d4-a716-446655440004",
          type: "sms",
          status: "scheduled",
          scheduled_at: new Date(Date.now() + 86400000).toISOString(),
          content: "Reminder: Your appointment is tomorrow at 10:00 AM",
          created_at: new Date().toISOString(),
        },
      ],
    };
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
  .inputValidator((input: unknown) => v.parse(CreateReminderInputSchema, input))
  .handler(async (): Promise<{ id: string }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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
  .inputValidator((input: unknown) => {
    const obj = input as Record<string, unknown>;
    if (!obj.id) throw new Error("id is required");
    v.parse(UpdateReminderInputSchema, obj.input);
    return obj as { id: string; input: Record<string, unknown> };
  })
  .handler(async (): Promise<{ success: boolean }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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
  .inputValidator((input: unknown) => {
    if (typeof input !== "object" || input === null || !("id" in input)) {
      throw new Error("id is required");
    }
    return input as { id: string };
  })
  .handler(async (): Promise<{ success: boolean }> => {
    // TODO(v0.8): Replace with real backend call
    throw new Error("Not yet implemented — backend service pending");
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
  .inputValidator((input: unknown) => {
    return v.parse(HealthEducationListInputSchema, input ?? {});
  })
  .handler(async ({ data }): Promise<HealthEducationListResponse> => {
    const articles = [
      {
        id: "550e8400-e29b-41d4-a716-446655440005",
        title: "Diabetes Management Tips",
        content:
          "Maintain a balanced diet, exercise regularly, and monitor blood sugar levels daily.",
        language: "en" as const,
        category: "diabetes" as const,
        tags: ["diabetes", "lifestyle"],
        author: "Dr. Patel",
        published_at: new Date().toISOString(),
        read_time_minutes: 5,
      },
      {
        id: "550e8400-e29b-41d4-a716-446655440006",
        title: "మాంసిక ఆరోగ్య సూచనలు",
        content: "సంతులిత ఆహారం, నిత్యంగా వ్యాయామం, మరియు \u0c30ాక్త పండులను రోజు గమనించండి.",
        language: "te" as const,
        category: "general" as const,
        tags: ["maternal", "telugu"],
        author: "Dr. Reddy",
        published_at: new Date().toISOString(),
        read_time_minutes: 7,
      },
      {
        id: "550e8400-e29b-41d4-a716-446655440007",
        title: "हाइ ब्लड प्रेशर कैसे कंट्रोल करें",
        content: "कम नमक का सेवन करें, नियमित व्यायाम करें, और स्वस्थ आहार लें.",
        language: "hi" as const,
        category: "cardiac" as const,
        tags: ["hypertension", "hindi"],
        author: "Dr. Kumar",
        published_at: new Date().toISOString(),
        read_time_minutes: 6,
      },
    ];
    return {
      articles: data.language ? articles.filter((a) => a.language === data.language) : articles,
    };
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

export const healthEducationQueryOptions = (input: { language?: string; category?: string } = {}) =>
  queryOptions({
    queryKey: ["engagement", "education", input],
    queryFn: () => getHealthEducationServerFn({ data: input }),
    staleTime: 5 * 60 * 1000,
  });
