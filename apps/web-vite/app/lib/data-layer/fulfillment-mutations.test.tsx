import type { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vite-plus/test";
import {
  fulfillmentKeys,
  useAcknowledgeAlertMutation,
  useAdjustStockMutation,
  useCreateQueueItemMutation,
  useUpdateQueueItemStatusMutation,
  type DataLayerRuntime,
} from "@khanect/data-layer";

/**
 * The shared fulfillment mutation hooks refresh every fulfillment query on success, so the queue,
 * alerts, inventory and board never show stale data after a change, and leave other domains alone.
 */
const TENANT_ID = "tenant-1";

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // Seed one query per fulfillment list plus an unrelated domain.
  for (const key of [
    fulfillmentKeys.board(TENANT_ID),
    fulfillmentKeys.queue(TENANT_ID),
    fulfillmentKeys.inventory(TENANT_ID),
    fulfillmentKeys.alerts(TENANT_ID),
    fulfillmentKeys.expiring(TENANT_ID),
    ["patients", "list"],
  ]) {
    queryClient.setQueryData(key, { seeded: true });
  }
  const fulfillment = {
    adjustStock: vi.fn().mockResolvedValue({ id: "inv-1" }),
    createQueueItem: vi.fn().mockResolvedValue({ id: "q-1" }),
    updateQueueItemStatus: vi.fn().mockResolvedValue({ id: "q-1" }),
    acknowledgeAlert: vi.fn().mockResolvedValue({ id: "a-1" }),
  };
  const runtime = { fulfillment } as unknown as DataLayerRuntime;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const isInvalidated = (key: readonly unknown[]) =>
    queryClient.getQueryState(key)?.isInvalidated ?? false;
  return { queryClient, runtime, fulfillment, wrapper, isInvalidated };
}

const CASES = [
  {
    name: "useAdjustStockMutation",
    useHook: useAdjustStockMutation,
    method: "adjustStock",
    input: { id: "00000000-0000-4000-8000-000000000001", newQuantity: 5, reason: "restock" },
  },
  {
    name: "useCreateQueueItemMutation",
    useHook: useCreateQueueItemMutation,
    method: "createQueueItem",
    input: { type: "requisition", priority: "routine", quantity: 1 },
  },
  {
    name: "useUpdateQueueItemStatusMutation",
    useHook: useUpdateQueueItemStatusMutation,
    method: "updateQueueItemStatus",
    input: { id: "q-1", status: "completed" },
  },
  {
    name: "useAcknowledgeAlertMutation",
    useHook: useAcknowledgeAlertMutation,
    method: "acknowledgeAlert",
    input: { id: "a-1", status: "acknowledged" },
  },
] as const;

describe("fulfillment mutation hooks", () => {
  it.each(CASES)("$name refreshes every fulfillment query on success", async (testCase) => {
    const { runtime, fulfillment, wrapper, isInvalidated } = setup();
    const { result } = renderHook(() => testCase.useHook(runtime), { wrapper });
    const callerOnSuccess = vi.fn();

    await act(async () => {
      await (result.current.mutateAsync as (input: unknown, opts?: unknown) => Promise<unknown>)(
        testCase.input,
        { onSuccess: callerOnSuccess },
      );
    });

    expect(fulfillment[testCase.method]).toHaveBeenCalledWith(testCase.input);
    expect(isInvalidated(fulfillmentKeys.board(TENANT_ID))).toBe(true);
    expect(isInvalidated(fulfillmentKeys.queue(TENANT_ID))).toBe(true);
    expect(isInvalidated(fulfillmentKeys.inventory(TENANT_ID))).toBe(true);
    expect(isInvalidated(fulfillmentKeys.alerts(TENANT_ID))).toBe(true);
    expect(isInvalidated(fulfillmentKeys.expiring(TENANT_ID))).toBe(true);
    expect(isInvalidated(["patients", "list"])).toBe(false);
    // The caller's own per-call callback still runs.
    expect(callerOnSuccess).toHaveBeenCalledTimes(1);
  });

  it.each(CASES)("$name leaves the cache alone and reports the error on failure", async (testCase) => {
    const { runtime, fulfillment, wrapper, isInvalidated } = setup();
    fulfillment[testCase.method].mockRejectedValue(new Error("backend down"));
    const { result } = renderHook(() => testCase.useHook(runtime), { wrapper });
    const callerOnError = vi.fn();

    await act(async () => {
      await (result.current.mutateAsync as (input: unknown, opts?: unknown) => Promise<unknown>)(
        testCase.input,
        { onError: callerOnError },
      ).catch(() => undefined);
    });

    expect(callerOnError).toHaveBeenCalledTimes(1);
    expect(isInvalidated(fulfillmentKeys.queue(TENANT_ID))).toBe(false);
  });
});
