/**
 * @vitest-environment happy-dom
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useNotifications, type NotificationItem } from "../useNotifications";

const STORAGE_KEY = "@mobile-staff/notifications";

let storage: Record<string, string> = {};

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn((key: string) => Promise.resolve(storage[key] ?? null)),
    setItem: vi.fn((key: string, value: string) => {
      storage[key] = value;
      return Promise.resolve();
    }),
    removeItem: vi.fn((key: string) => {
      delete storage[key];
      return Promise.resolve();
    }),
  },
}));

describe("useNotifications", () => {
  beforeEach(() => {
    storage = {};
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("should load empty notifications when storage is empty", async () => {
    const { result } = renderHook(() => useNotifications());

    await waitFor(() => expect(result.current.loaded).toBe(true));

    expect(result.current.notifications).toEqual([]);
    expect(result.current.unreadCount).toBe(0);
  });

  it("should load notifications from storage", async () => {
    const items: NotificationItem[] = [
      { id: "1", title: "Test", body: "Body", timestamp: Date.now(), read: false },
    ];
    storage[STORAGE_KEY] = JSON.stringify(items);

    const { result } = renderHook(() => useNotifications());

    await waitFor(() => expect(result.current.loaded).toBe(true));

    expect(result.current.notifications).toHaveLength(1);
    expect(result.current.unreadCount).toBe(1);
  });

  it("should mark a notification as read", async () => {
    const items: NotificationItem[] = [
      { id: "1", title: "Test", body: "Body", timestamp: Date.now(), read: false },
    ];
    storage[STORAGE_KEY] = JSON.stringify(items);

    const { result } = renderHook(() => useNotifications());

    await waitFor(() => expect(result.current.loaded).toBe(true));

    await act(async () => {
      await result.current.markRead("1");
    });

    expect(result.current.notifications[0].read).toBe(true);
    expect(result.current.unreadCount).toBe(0);
    expect(storage[STORAGE_KEY]).toContain('"read":true');
  });

  it("should mark all notifications as read", async () => {
    const items: NotificationItem[] = [
      { id: "1", title: "A", body: "Body", timestamp: Date.now(), read: false },
      { id: "2", title: "B", body: "Body", timestamp: Date.now(), read: false },
    ];
    storage[STORAGE_KEY] = JSON.stringify(items);

    const { result } = renderHook(() => useNotifications());

    await waitFor(() => expect(result.current.loaded).toBe(true));

    await act(async () => {
      await result.current.markAllRead();
    });

    expect(result.current.notifications.every((n) => n.read)).toBe(true);
    expect(result.current.unreadCount).toBe(0);
  });

  it("should clear all notifications", async () => {
    const items: NotificationItem[] = [
      { id: "1", title: "Test", body: "Body", timestamp: Date.now(), read: false },
    ];
    storage[STORAGE_KEY] = JSON.stringify(items);

    const { result } = renderHook(() => useNotifications());

    await waitFor(() => expect(result.current.loaded).toBe(true));

    await act(async () => {
      await result.current.clearAll();
    });

    expect(result.current.notifications).toEqual([]);
    expect(result.current.unreadCount).toBe(0);
    expect(storage[STORAGE_KEY]).toBeUndefined();
  });
});
