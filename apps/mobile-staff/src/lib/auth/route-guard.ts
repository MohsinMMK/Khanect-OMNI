const PUBLIC_PATHS = new Set(['/login']);

export function resolveStaffAuthRedirect(params: {
  isAuthenticated: boolean;
  isLoading: boolean;
  pathname: string;
}): '/' | '/login' | null {
  const { isAuthenticated, isLoading, pathname } = params;

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated && !PUBLIC_PATHS.has(pathname)) {
    return '/login';
  }

  if (isAuthenticated && PUBLIC_PATHS.has(pathname)) {
    return '/';
  }

  return null;
}
