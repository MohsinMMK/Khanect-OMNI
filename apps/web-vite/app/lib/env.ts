/**
 * Require an environment variable. Throws in production if missing;
 * falls back to dev default in development.
 */
export function requireEnv(
  name: string,
  value: string | undefined,
  devFallback: string,
): string {
  if (value) return value;
  if (import.meta.env.PROD) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return devFallback;
}
