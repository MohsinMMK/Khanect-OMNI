/**
 * Settings server functions for web-vite (TanStack Start).
 *
 * Provides profile read and update server functions for the settings page.
 * Both functions derive context from tenantFunctionMiddleware — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  UpdateProfileInputSchema,
  UpdateReminderSettingsInputSchema,
  UpdateIntegrationSettingsInputSchema,
  type UpdateProfileInput,
  type UpdateReminderSettingsInput,
  type UpdateIntegrationSettingsInput,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchUserProfile,
  updateUserProfile,
  updateUserReminderSettings,
  fetchIntegrationSettings,
  updateIntegrationSettings,
} from "../server/settings-data";

/**
 * Server function to update the current user's profile name.
 * Defense-in-depth: .inputValidator() gates with same schema used on client.
 */
export const updateProfileServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateProfileInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: UpdateProfileInput }) => {
      const ctx = context as TenantFunctionContext;
      return updateUserProfile({ userId: ctx.userId, data });
    },
  );

/**
 * Server function to get the current user's profile for pre-filling the form.
 */
export const getProfileServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }) => {
    const ctx = context as TenantFunctionContext;
    return fetchUserProfile({ userId: ctx.userId });
  });

/**
 * Server function to update the current user's reminder settings.
 */
export const updateReminderSettingsServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateReminderSettingsInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: UpdateReminderSettingsInput }) => {
      const ctx = context as TenantFunctionContext;
      return updateUserReminderSettings({ userId: ctx.userId, data });
    },
  );

/**
 * Server function to get the current user's integration settings.
 */
export const getIntegrationSettingsServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .handler(async ({ context }) => {
    const ctx = context as TenantFunctionContext;
    return fetchIntegrationSettings({ userId: ctx.userId });
  });

/**
 * Server function to update the current user's integration settings.
 */
export const updateIntegrationSettingsServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateIntegrationSettingsInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: UpdateIntegrationSettingsInput }) => {
      const ctx = context as TenantFunctionContext;
      return updateIntegrationSettings({ userId: ctx.userId, data });
    },
  );
