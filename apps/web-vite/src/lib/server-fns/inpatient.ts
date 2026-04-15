import { createServerFn } from "@tanstack/react-start";
import * as v from "valibot";
import {
  jwtInterceptorMiddleware,
  tenantFunctionMiddleware,
  type TenantFunctionContext,
} from "./middleware";
import {
  AdmitPatientInputSchema,
  DischargePatientInputSchema,
  UpdateBedStatusInputSchema,
} from "@khanect/data-layer";

export const admitPatientServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(AdmitPatientInputSchema, input))
  .handler(async ({ data }): Promise<{ success: true; bedId: string }> => {
    return { success: true, bedId: data.bedId };
  });

export const dischargePatientServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(DischargePatientInputSchema, input))
  .handler(async ({ data }): Promise<{ success: true; bedId: string }> => {
    return { success: true, bedId: data.bedId };
  });

export const updateBedStatusServerFn = createServerFn({ method: "POST" })
  .middleware([jwtInterceptorMiddleware, tenantFunctionMiddleware])
  .inputValidator((input: unknown) => v.parse(UpdateBedStatusInputSchema, input))
  .handler(async ({ data }): Promise<{ success: true; bedId: string }> => {
    return { success: true, bedId: data.bedId };
  });
