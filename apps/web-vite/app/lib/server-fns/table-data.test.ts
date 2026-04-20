import { describe, expect, it, vi, beforeEach } from "vite-plus/test";
import { createWebRuntime } from "../data-layer/runtime";
import { platformHospitalsQueryOptions, platformUsersQueryOptions } from "./platform";

vi.mock("./patients", () => ({
  listPatientsServerFn: vi.fn().mockResolvedValue({
    patients: [],
    warning: undefined,
  }),
  getPatientByIdServerFn: vi.fn(),
}));

vi.mock("./staff", () => ({
  listStaffServerFn: vi.fn().mockResolvedValue({
    staff: [],
    warning: undefined,
  }),
}));

vi.mock("./fulfillment", () => ({
  listFulfillmentBoardServerFn: vi.fn(),
  listFulfillmentQueueServerFn: vi.fn().mockResolvedValue({
    items: [],
    warning: undefined,
  }),
  listFulfillmentInventoryServerFn: vi.fn().mockResolvedValue({
    items: [],
    warning: undefined,
  }),
  listFulfillmentAlertsServerFn: vi.fn().mockResolvedValue({
    items: [],
    warning: undefined,
  }),
}));

describe("createWebRuntime table forwarding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("forwards patient table state into the server function", async () => {
    const runtime = createWebRuntime();
    const input = {
      search: "alice",
      sortBy: "name",
      sortDirection: "asc",
      limit: 25,
      offset: 50,
    } as const;

    await runtime.patients.list(input);

    const { listPatientsServerFn } = await import("./patients");
    expect(listPatientsServerFn).toHaveBeenCalledWith({ data: input });
  });

  it("forwards staff table state into the server function", async () => {
    const runtime = createWebRuntime();
    const input = {
      search: "nurse",
      sortBy: "role",
      sortDirection: "desc",
      limit: 25,
      offset: 0,
    } as const;

    await runtime.staff.list(input);

    const { listStaffServerFn } = await import("./staff");
    expect(listStaffServerFn).toHaveBeenCalledWith({ data: input });
  });

  it("forwards fulfillment queue table state into the server function", async () => {
    const runtime = createWebRuntime();
    const input = {
      search: "ward",
      sortBy: "priority",
      sortDirection: "desc",
      limit: 50,
      offset: 100,
    } as const;

    await runtime.fulfillment.listQueue("tenant-1", input);

    const { listFulfillmentQueueServerFn } = await import("./fulfillment");
    expect(listFulfillmentQueueServerFn).toHaveBeenCalledWith({ data: input });
  });
});

describe("platform query options", () => {
  it("keys hospitals queries by the full input object", () => {
    const input = {
      search: "city",
      sortBy: "name",
      sortDirection: "asc",
      limit: 25,
      offset: 0,
    } as const;

    const opts = platformHospitalsQueryOptions(input);

    expect(opts.queryKey).toEqual(["platform", "hospitals", input]);
  });

  it("keys users queries by the full input object", () => {
    const input = {
      search: "admin",
      sortBy: "fullName",
      sortDirection: "desc",
      limit: 25,
      offset: 50,
    } as const;

    const opts = platformUsersQueryOptions(input);

    expect(opts.queryKey).toEqual(["platform", "users", input]);
  });
});
