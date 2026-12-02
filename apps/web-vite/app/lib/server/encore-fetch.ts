import { getRequestHeader } from "@tanstack/react-start/server";

const LOCAL_ENCORE_API_BASE_URL = "http://localhost:4000";

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function getEncoreApiBaseUrl(): string {
  const configured =
    process.env.ENCORE_API_BASE ||
    process.env.ENCORE_API_URL ||
    process.env.VITE_ENCORE_API_BASE ||
    process.env.VITE_ENCORE_API_URL ||
    import.meta.env.VITE_ENCORE_API_BASE ||
    import.meta.env.VITE_ENCORE_API_URL;

  return trimTrailingSlash(configured || LOCAL_ENCORE_API_BASE_URL);
}

export async function encoreFetch<T>(
  baseUrlOrPath: string,
  pathOrInit?: string | RequestInit,
  initMaybe?: RequestInit,
): Promise<T> {
  const baseUrl = typeof pathOrInit === "string" ? baseUrlOrPath : getEncoreApiBaseUrl();
  const path = typeof pathOrInit === "string" ? pathOrInit : baseUrlOrPath;
  const init = typeof pathOrInit === "string" ? initMaybe : pathOrInit;

  const authHeader = getRequestHeader("authorization");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(authHeader ? { Authorization: authHeader } : {}),
  };

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { ...headers, ...init?.headers },
  });

  if (!res.ok) {
    throw new Error(`Encore request failed: ${res.status} ${res.statusText}`);
  }

  // Encore endpoints without a response payload (e.g. DELETE) return no body.
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
