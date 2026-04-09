/**
 * Role resolution helpers for web-vite (TanStack Start).
 *
 * Re-exports the canonical resolveEffectiveRole from the legacy web app
 * so server functions in web-vite share the same role-normalization logic
 * without duplicating the implementation.
 *
 * NOTE: This is a thin re-export. The source of truth remains
 * apps/web/src/lib/auth/role-capabilities.ts until the full migration is
 * complete.
 */

export interface RoleSource {
  role?: string | null;
  role_override?: string | null;
}

function normalizeRoleValue(value: string | null | undefined): string | null {
  if (!value) return null;
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

/**
 * Derives the effective role from a profile row.
 * Prefers `role_override` when set, falls back to `role`.
 */
export function resolveEffectiveRole(source: RoleSource): string | null {
  return normalizeRoleValue(source.role_override ?? source.role ?? null);
}
