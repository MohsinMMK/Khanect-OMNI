import { defineEventHandler } from "h3";
import {
  buildRuntimeConfigFromEnv,
  type RuntimeConfig,
} from "../../../app/lib/config/runtime-shared";

export default defineEventHandler((event): RuntimeConfig => {
  /**
   * Runtime Configuration Endpoint
   *
   * Serves public configuration to the browser at request time.
   * This ensures env vars are truly runtime-injected, not build-time bundled.
   *
   * SECURITY: Only expose PUBLIC/SANITIZED config here.
   * Never expose secrets, API keys, or sensitive data.
   */

  // Set cache headers - config may change per deployment
  event.node.res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  event.node.res.setHeader("Pragma", "no-cache");

  return buildRuntimeConfigFromEnv();
});
