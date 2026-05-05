/**
 * User settings server functions for web-vite (TanStack Start).
 *
 * Provides user settings read and update server functions for the settings page.
 * Both functions derive context from tenantFunctionMiddleware — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  UpdateUserSettingsInputSchema,
  type UpdateUserSettingsInput,
} from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchUserSettings,
  updateUserSettings,
} from "../server/user-settings-data";

/**
 * Server function to update the current user's general settings.
 * Defense-in-depth: .inputValidator() gates with same schema used on client.
 */
export const updateUserSettingsServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "settings.write",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(UpdateUserSettingsInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: UpdateUserSettingsInput;
    }) => {
      const ctx = context as TenantFunctionContext;
      return updateUserSettings({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        data,
      });
    },
  );

/**
 * Server function to get the current user's general settings.
 */
export const getUserSettingsServerFn = createServerFn({ method: "GET" })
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
    return fetchUserSettings({
      userId: ctx.userId,
      tenantId: ctx.tenantId,
    });
  });
