/**
 * LiveKit server functions for token generation.
 *
 * Proxies to Go backend for actual token generation.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { liveKitServerConfig } from "../livekit/config";
import type { LiveKitTokenResponse } from "../livekit/types";
import { logAuditEvent } from "./middleware/audit";

const RequestLiveKitTokenInputSchema = v.object({
  roomName: v.optional(v.string()),
  patientId: v.optional(v.string()),
});

const EndLiveKitSessionInputSchema = v.object({
  roomName: v.string(),
});

/**
 * Request a LiveKit token from the Go backend.
 * Creates a new room if roomName not provided.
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

    // Generate unique room name if not provided
    const roomName = data.roomName ?? `${ctx.tenantId}:${ctx.userId}:${Date.now()}`;
    const participantIdentity = `user:${ctx.userId}`;

    // Best-effort audit log for video call initiation
    if (data.patientId) {
      await logAuditEvent({
        event_type: "data_access",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        patient_id: data.patientId,
        resource_type: "video_call",
        resource_id: roomName,
        action: "video_call_start",
        reason: "Provider initiated video consultation",
      });
    }

    // Call Go backend for token
    const response = await fetch(`${liveKitServerConfig.apiUrl}/agent/livekit/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        roomName,
        participantIdentity,
        tenantId: ctx.tenantId,
        userId: ctx.userId,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to get LiveKit token: ${error}`);
    }

    const responseData = await response.json();

    return {
      token: responseData.token,
      wsUrl: responseData.wsUrl ?? liveKitServerConfig.apiUrl.replace("http", "wss"),
      roomName,
      participantIdentity,
      expiresAt: responseData.expiresAt,
    };
  });

/**
 * End a LiveKit session.
 * Notifies backend to disconnect agent.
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

    const response = await fetch(`${liveKitServerConfig.apiUrl}/agent/livekit/session/end`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        roomName: data.roomName,
        tenantId: ctx.tenantId,
        userId: ctx.userId,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to end session: ${error}`);
    }

    await logAuditEvent({
      event_type: "data_access",
      actor_id: ctx.userId,
      actor_type: "user",
      tenant_id: ctx.tenantId,
      resource_type: "livekit_session",
      resource_id: data.roomName,
      action: "end_call",
      reason: "Provider ended video/voice consultation",
    });
  });
