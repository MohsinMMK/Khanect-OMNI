/**
 * Route labels and role mappings for TanStack Router.
 *
 * ROUTE_LABELS: Maps route IDs to page labels for breadcrumbs.
 * PERSONA_ROOTS: Maps personas to their default route paths.
 * ROLE_ALLOWED: Maps layout personas to allowed roles (for role guards).
 */

// Testable role mapping for layout guards
export const ROLE_ALLOWED: Record<string, string[]> = {
  admin: ["admin", "provider", "staff"],
  provider: ["provider", "admin"],
  facilities: ["staff", "admin"],
  fulfillment: ["staff", "admin", "provider"],
};

// Persona default roots for navigation
export const PERSONA_ROOTS: Record<string, string> = {
  admin: "/dashboard",
  provider: "/provider",
  facilities: "/facilities",
  fulfillment: "/fulfillment",
};

// Persona labels for UI display
export const PERSONA_CONFIG: Record<string, { label: string; defaultPath: string }> = {
  admin: { label: "Admin", defaultPath: "/dashboard" },
  provider: { label: "Provider", defaultPath: "/provider" },
  fulfillment: { label: "Fulfillment", defaultPath: "/fulfillment" },
  facilities: { label: "Facilities", defaultPath: "/facilities" },
};

// Route labels keyed by route ID for breadcrumb generation
// Note: These map to TanStack Router route IDs, not pathnames
export const ROUTE_LABELS: Record<string, string> = {
  // Admin routes
  "/_authenticated/_admin/dashboard": "Dashboard",
  "/_authenticated/_admin/staff": "Staff",
  "/_authenticated/_admin/schedule": "Schedule",
  "/_authenticated/_admin/tasks": "Tasks",
  "/_authenticated/_admin/bed-board": "Bed Board",
  "/_authenticated/_admin/patients": "Patients",
  "/_authenticated/_admin/patients/$id": "Patient Details",
  "/_authenticated/_admin/patients/new": "New Patient",
  "/_authenticated/_admin/statistics": "Statistics & Reports",
  "/_authenticated/_admin/billing": "Billing",
  "/_authenticated/_admin/documents": "Documents",
  "/_authenticated/_admin/settings": "Settings",
  "/_authenticated/_admin/compliance": "Compliance",
  "/_authenticated/_admin/compliance/consents": "Consents",
  "/_authenticated/_admin/compliance/audit-logs": "Audit Logs",
  "/_authenticated/_admin/compliance/anonymization": "Anonymization",
  "/_authenticated/_admin/engagement/timeline": "Health Timeline",
  "/_authenticated/_admin/engagement/reminders": "Reminders",
  "/_authenticated/_admin/engagement/education": "Education",
  "/_authenticated/_admin/referrals": "Referrals",
  "/_authenticated/_admin/api-docs": "API Docs",
  "/_authenticated/_admin/ai-insights": "AI Insights",
  "/_authenticated/_admin/ai-assistant": "AI Assistant",
  "/_authenticated/_admin/alert-rules": "Smart Alerts",

  // Provider routes
  "/_authenticated/_provider/provider": "Dashboard",
  "/_authenticated/_provider/provider_/patients": "My Patients",
  "/_authenticated/_provider/provider_/patients_/$id": "Patient Details",
  "/_authenticated/_provider/provider_/schedule": "Schedule",
  "/_authenticated/_provider/provider_/settings": "Settings",

  // Facilities routes
  "/_authenticated/_facilities/facilities": "Jobs",
  "/_authenticated/_facilities/facilities_/beds": "Bed Board",
  "/_authenticated/_facilities/facilities/schedule": "Schedule",
  "/_authenticated/_facilities/facilities/map": "Location Map",
  "/_authenticated/_facilities/facilities/history": "History",
  "/_authenticated/_facilities/facilities/alerts": "Alerts",
  "/_authenticated/_facilities/facilities/settings": "Settings",

  // Fulfillment routes
  "/_authenticated/_fulfillment/fulfillment": "Board",
  "/_authenticated/_fulfillment/queue": "Queue",
  "/_authenticated/_fulfillment/inventory": "Inventory",
  "/_authenticated/_fulfillment/alerts": "Alerts",
  "/_authenticated/_fulfillment/fulfillment/schedule": "Schedule",
  "/_authenticated/_fulfillment/fulfillment/settings": "Settings",

  // Platform routes
  "/_platform/platform": "Platform Overview",
  "/_platform/platform/hospitals": "Hospitals",
  "/_platform/platform/hospitals/$id": "Hospital Details",
  "/_platform/platform/users": "Users",
  "/_platform/platform/settings": "Settings",

  // Auth routes
  "/_auth/login": "Login",
  "/_auth/signup": "Sign Up",
};

// Get page label from current route info
export function getPageLabel(routeId: string): string {
  return ROUTE_LABELS[routeId] || "Dashboard";
}
