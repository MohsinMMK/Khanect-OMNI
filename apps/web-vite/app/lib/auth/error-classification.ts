export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "string") {
    return error;
  }

  return "";
}

export function isRouterRedirect(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  if ("_type" in error && error._type === "redirect") {
    return true;
  }

  return "to" in error;
}

export function isSupabaseConfigError(error: unknown): boolean {
  return getErrorMessage(error).includes("Supabase configuration missing");
}

export function isServerFnTransportError(error: unknown): boolean {
  const message = getErrorMessage(error).toLowerCase();

  return (
    message.includes("content-type header") ||
    message.includes("404 not found") ||
    message.includes("/_serverfn/")
  );
}

export function isRecoverableAuthError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const message = getErrorMessage(error).toLowerCase();
  const statusCode =
    "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : undefined;

  if (statusCode === 401) {
    return true;
  }

  return (
    message.includes("unauthorized: no valid session found") ||
    message.includes("tenant context is required")
  );
}
