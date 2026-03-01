// Encore service definition for the Auth Gateway Service
// This file defines the service metadata for the Encore framework

import { Service } from "encore.dev/service";

/**
 * Auth Gateway Service
 * 
 * Provides JWT verification, token introspection, and authentication
 * services for the Khanect Omni Health platform.
 * 
 * Endpoints:
 * - POST /auth/verify     - Verify JWT tokens
 * - POST /auth/introspect - Introspect token details
 * - GET  /auth/health     - Service health check
 */
export default new Service("auth", {
  // Service configuration
  description: "Authentication Gateway Service for JWT verification and token management",
  
  // Middleware configuration
  middleware: [
    // Auth middleware is configured in the service implementation
  ],
  
  // API gateway configuration
  gateway: {
    // Allow public access to health check
    publicPaths: ["/auth/health"],
  },
});
