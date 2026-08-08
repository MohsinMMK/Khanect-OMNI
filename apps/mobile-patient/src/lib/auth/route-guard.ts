export type PatientAuthRedirect = '/' | '/login' | null;

const UNAUTHENTICATED_ROUTES = new Set([
  '/login',
  '/signup',
  '/forgot-password',
  '/reset-password',
]);

const GUEST_ONLY_ROUTES = new Set([
  '/login',
  '/signup',
  '/forgot-password',
]);

export function resolvePatientAuthRedirect(
  pathname: string,
  isAuthenticated: boolean,
): PatientAuthRedirect {
  if (!isAuthenticated && !UNAUTHENTICATED_ROUTES.has(pathname)) {
    return '/login';
  }

  if (isAuthenticated && GUEST_ONLY_ROUTES.has(pathname)) {
    return '/';
  }

  return null;
}
