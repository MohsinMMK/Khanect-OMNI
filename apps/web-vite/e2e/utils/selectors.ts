/**
 * Centralized selectors for E2E tests.
 * Prefer semantic roles/labels; fall back to test IDs when needed.
 */
export const selectors = {
  login: {
    emailInput: 'input[type="email"]',
    passwordInput: 'input[type="password"]',
    submitButton: 'button[type="submit"]',
  },
  shell: {
    sidebar: "[data-testid='sidebar']",
    mainContent: "main",
    userMenu: "[data-testid='user-menu']",
  },
  patients: {
    listContainer: "[data-testid='patients-list']",
    searchInput: "[data-testid='patient-search']",
    addButton: "[data-testid='add-patient']",
  },
} as const;
