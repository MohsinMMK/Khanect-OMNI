// Vitest 5 removed the global `jest.Matchers` bridge that @testing-library/jest-dom 6.x types
// relied on, and jest-dom 8 (Vitest 5 types) is still inside the release-age window. Bridge the
// jest-dom 6 matcher types onto Vitest's `Matchers<R, T>` (setup.ts registers them at runtime).
// Remove this file once @testing-library/jest-dom >= 8 is adopted.
import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

declare module "vite-plus/test" {
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends TestingLibraryMatchers<T, R> {}
}
