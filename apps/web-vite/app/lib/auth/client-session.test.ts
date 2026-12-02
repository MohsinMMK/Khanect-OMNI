import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { queryClient } from "../query-client";
import {
  clearClientSession,
  clearClientSessionOnSignOut,
  signOutAndClearClientSession,
} from "./client-session";

const PREVIOUS_USER_KEY = ["patients", "list"] as const;

function seedPreviousUserCache() {
  queryClient.setQueryData(PREVIOUS_USER_KEY, [{ id: "previous-user-patient" }]);
  queryClient.setQueryData(["platform", "activity"], { items: [] });
}

function cacheIsEmpty() {
  return queryClient.getQueryCache().getAll().length === 0;
}

describe("client session lifecycle", () => {
  beforeEach(() => {
    queryClient.clear();
  });

  describe("clearClientSession", () => {
    it("drops every cached query of the previous user", () => {
      seedPreviousUserCache();

      clearClientSession();

      expect(cacheIsEmpty()).toBe(true);
    });

    it("also drops pending mutation state", () => {
      queryClient.getMutationCache().build(queryClient, { mutationFn: async () => "ok" });
      expect(queryClient.getMutationCache().getAll()).toHaveLength(1);

      clearClientSession();

      expect(queryClient.getMutationCache().getAll()).toHaveLength(0);
    });
  });

  describe("signOutAndClearClientSession", () => {
    it("signs out, then clears the cache", async () => {
      seedPreviousUserCache();
      const signOut = vi.fn().mockResolvedValue({ error: null });

      await signOutAndClearClientSession({ signOut });

      expect(signOut).toHaveBeenCalledTimes(1);
      expect(cacheIsEmpty()).toBe(true);
    });

    it("still clears the cache when the sign-out request fails, and reports the failure", async () => {
      seedPreviousUserCache();
      const signOut = vi.fn().mockRejectedValue(new Error("network down"));

      await expect(signOutAndClearClientSession({ signOut })).rejects.toThrow("network down");

      expect(cacheIsEmpty()).toBe(true);
    });
  });

  describe("clearClientSessionOnSignOut", () => {
    function subscribe() {
      const unsubscribe = vi.fn();
      let listener: ((event: string) => void) | undefined;
      const onAuthStateChange = vi.fn((callback: (event: string) => void) => {
        listener = callback;
        return { data: { subscription: { unsubscribe } } };
      });
      const stop = clearClientSessionOnSignOut({ onAuthStateChange } as never);
      return { emit: (event: string) => listener?.(event), stop, unsubscribe };
    }

    it("clears the cache on SIGNED_OUT (e.g. another tab signed out)", () => {
      seedPreviousUserCache();
      const { emit } = subscribe();

      emit("SIGNED_OUT");

      expect(cacheIsEmpty()).toBe(true);
    });

    it.each(["INITIAL_SESSION", "SIGNED_IN", "TOKEN_REFRESHED", "USER_UPDATED"])(
      "keeps the cache on %s",
      (event) => {
        seedPreviousUserCache();
        const { emit } = subscribe();

        emit(event);

        expect(queryClient.getQueryData(PREVIOUS_USER_KEY)).toBeDefined();
      },
    );

    it("returns an unsubscribe that detaches the Supabase listener", () => {
      const { stop, unsubscribe } = subscribe();

      stop();

      expect(unsubscribe).toHaveBeenCalledTimes(1);
    });
  });

  it("the sidebar's Sign Out goes through signOutAndClearClientSession", () => {
    const sidebar = readFileSync(
      resolve(import.meta.dirname, "../../components/shell/AppSidebar.tsx"),
      "utf8",
    );

    expect(sidebar).toMatch(
      /signOutAndClearClientSession\(createSupabaseBrowserClient\(\)\.auth\)/,
    );
    expect(sidebar).not.toMatch(/supabase\.auth\.signOut\(/);
  });
});
