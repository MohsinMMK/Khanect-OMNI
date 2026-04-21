/**
 * Tenant-safe staff server functions for web-vite (TanStack Start).
 *
 * All functions derive tenant scope from middleware context — not from
 * client-supplied parameters.
 */

import { createServerFn } from "@tanstack/react-start";
import {
  StaffListInputSchema,
  CreateStaffInputSchema,
  UpdateStaffInputSchema,
  type StaffListResult,
  type CreateStaffInput,
  type UpdateStaffInput,
} from "@khanect/data-layer";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  createAuthorizationMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  fetchTenantStaff,
  insertTenantStaff,
  updateTenantStaff,
  deleteTenantStaff,
} from "../server/staff-data";
import { checkAuthorization } from "../auth/check";
import { logAuditEvent } from "./middleware/audit";

const StaffByIdInputSchema = v.object({
  id: v.pipe(v.string(), v.uuid()),
});

/**
 * Server function that returns the list of staff members for the current tenant.
 */
export const listStaffServerFn = createServerFn({ method: "GET" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "staff.read",
      getResource: (ctx) => ({ type: "tenant", id: ctx.tenantId }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(StaffListInputSchema, input))
  .handler(async ({ context, data }): Promise<StaffListResult> => {
    const ctx = context as TenantFunctionContext;
    return fetchTenantStaff({
      tenantId: ctx.tenantId,
      input: data,
    });
  });

export const createStaffServerFn = createServerFn({ method: "POST" })
  .middleware([
    jwtInterceptorMiddleware,
    tenantFunctionMiddleware,
    createAuthorizationMiddleware({
      action: "patient.register",
      getResource: () => ({ type: "tenant", id: "" }),
    }),
  ])
  .inputValidator((input: unknown) => v.parse(CreateStaffInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: CreateStaffInput }) => {
      const ctx = context as TenantFunctionContext;
      const staff = await insertTenantStaff({ tenantId: ctx.tenantId, data });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        resource_type: "profile",
        resource_id: staff.id,
        action: "create_staff",
        data_categories: ["staff_profile"],
        metadata: {},
      });
      return staff;
    },
  );

export const updateStaffServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(UpdateStaffInputSchema, input))
  .handler(
    async ({ context, data }: { context: TenantFunctionContext; data: UpdateStaffInput }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_profile",
        resource: { type: "tenant", id: "" },
      });
      if (!decision.allowed) {
        throw new Error(
          JSON.stringify({ type: "authorization_denied", action: "patient.edit_profile" }),
        );
      }
      const { id, ...updateData } = data;
      const staff = await updateTenantStaff({
        tenantId: ctx.tenantId,
        staffId: id,
        data: updateData,
      });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        resource_type: "profile",
        resource_id: id,
        action: "update_staff",
        data_categories: ["staff_profile"],
        metadata: {},
      });
      return staff;
    },
  );

export const deleteStaffServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(StaffByIdInputSchema, input))
  .handler(
    async ({
      context,
      data,
    }: {
      context: TenantFunctionContext;
      data: v.InferOutput<typeof StaffByIdInputSchema>;
    }) => {
      const ctx = context as TenantFunctionContext;
      const decision = await checkAuthorization({
        userId: ctx.userId,
        tenantId: ctx.tenantId,
        action: "patient.edit_profile",
        resource: { type: "tenant", id: "" },
      });
      if (!decision.allowed) {
        throw new Error(
          JSON.stringify({ type: "authorization_denied", action: "patient.edit_profile" }),
        );
      }
      const result = await deleteTenantStaff({ tenantId: ctx.tenantId, staffId: data.id });
      await logAuditEvent({
        event_type: "data_write",
        actor_id: ctx.userId,
        actor_type: "user",
        tenant_id: ctx.tenantId,
        resource_type: "profile",
        resource_id: data.id,
        action: "delete_staff",
        data_categories: ["staff_profile"],
        metadata: {},
      });
      return result;
    },
  );
