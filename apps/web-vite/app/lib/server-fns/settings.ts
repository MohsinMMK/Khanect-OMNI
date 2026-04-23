/**
 * Settings server functions for web-vite (TanStack Start).
 *
 * Provides profile read and update server functions for the settings page.
 * Both functions derive context from tenantFunctionMiddleware — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import { UpdateProfileInputSchema, type UpdateProfileInput } from "@khanect/data-layer";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import { fetchUserProfile, updateUserProfile } from "../server/settings-data";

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
