/**
 * Test mocks index - Re-export all mock utilities for convenient imports.
 *
 * @example
 * import { createMockPatient, mockUsers, server } from '@/test/mocks'
 */

// Data layer mocks
export * from "./data-layer";

// Auth mocks
export * from "./auth";

// Tenant mocks
export * from "./tenant";

// MSW server
export { server } from "./server";
