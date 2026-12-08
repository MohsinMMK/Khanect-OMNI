/**
 * Test Setup
 *
 * Global test configuration and mocks for mobile-staff tests.
 */

import { afterEach, vi } from "vite-plus/test";

// Global test timeout
vi.setConfig({ testTimeout: 10000 });

// Mock console methods during tests (optional - uncomment if needed)
// global.console = {
//   ...console,
//   log: jest.fn(),
//   debug: jest.fn(),
//   info: jest.fn(),
//   warn: jest.fn(),
//   error: jest.fn(),
// };

// Mock environment variables
process.env.EXPO_PUBLIC_API_URL = "http://localhost:3000/api/v1/mobile";
process.env.EXPO_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
process.env.EXPO_PUBLIC_APP_VERSION = "1.0.0";

// Global fetch mock for node environment
global.fetch = vi.fn();

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
});
