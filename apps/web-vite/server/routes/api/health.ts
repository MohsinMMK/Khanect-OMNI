/**
 * Health check endpoint for Kubernetes liveness probes.
 * Returns basic service status information.
 */
export default defineEventHandler(() => {
  const health = {
    status: "ok",
    service: "web-vite",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };

  return health;
});
