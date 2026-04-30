import { getRequestHeader } from "@tanstack/react-start/server";

export async function encoreFetch<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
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

  return res.json() as Promise<T>;
}
