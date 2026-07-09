/**
 * LiveKit server functions for token generation.
 *
 * Proxies to Go backend for actual token generation.
 * Identity is resolved by Encore from the forwarded Authorization JWT.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import type { LiveKitTokenResponse } from "../livekit/types";
import { logAuditEvent } from "./middleware/audit";
import { encoreFetch } from "@/lib/server/encore-fetch";

const RequestLiveKitTokenInputSchema = v.object({
  patientId: v.optional(v.string()),
  language: v.optional(v.string()),
});

const EndLiveKitSessionInputSchema = v.object({
  sessionId: v.string(),
});

interface BackendLiveKitTokenResponse {
  token: string;
  url: string;
  room_name: string;
  session_id: string;
  expires_at?: string;
  expiresAt?: string;
}

/**
 * Request a LiveKit token from the Go backend.
 * Backend creates the room and session from the authenticated identity.
 */
export const requestLiveKitTokenServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "livekit.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(RequestLiveKitTokenInputSchema, input))
  .handler(async ({ context, data }): Promise<LiveKitTokenResponse> => {
    const ctx = context as TenantFunctionContext;
    const participantIdentity = `user:${ctx.userId}`;

    const responseData = await encoreFetch<BackendLiveKitTokenResponse>(
      "/api/ai/livekit/token",
      {
        method: "POST",
        body: JSON.stringify({
          consent_given: true,
          ...(data.language ? { language: data.language } : {}),
        }),
      },
    );

    const roomName = responseData.room_name;
    const sessionId = responseData.session_id;
    const expiresAt = responseData.expires_at ?? responseData.expiresAt;

    // Best-effort audit log for video call initiation
    if (data.patientId) {
      await logAuditEvent({
        event_type: "data_access",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: data.patientId,
        resource_type: "video_call",
        resource_id: sessionId || roomName,
        action: "video_call_start",
        reason: "Provider initiated video consultation",
      });
    }

    return {
      token: responseData.token,
      wsUrl: responseData.url,
      roomName,
      sessionId,
      participantIdentity,
      ...(expiresAt ? { expiresAt } : {}),
    };
  });

/**
 * End a LiveKit session.
 * Notifies backend to disconnect agent via session_id.
 */
export const endLiveKitSessionServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "livekit.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(EndLiveKitSessionInputSchema, input))
  .handler(async ({ context, data }): Promise<void> => {
    const ctx = context as TenantFunctionContext;

    await encoreFetch<{ success: boolean }>("/api/ai/livekit/session/end", {
      method: "POST",
      body: JSON.stringify({
        session_id: data.sessionId,
      }),
    });

    await logAuditEvent({
      event_type: "data_access",
      actor_id: ctx.userId,
      actor_type: "user",
      tenant_id: ctx.tenantId,
      resource_type: "livekit_session",
      resource_id: data.sessionId,
      action: "end_call",
      reason: "Provider ended video/voice consultation",
    });
  });
