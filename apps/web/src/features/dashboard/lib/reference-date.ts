// Returns the current date for the dashboard
// This ensures the calendar and timeline show today's actual date
export function createDashboardReferenceDate() {
  return new Date()
}

// Format the current date for display
export function getDashboardReferenceDateLabel(date: Date = new Date()): string {
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })
}

// Keep for backward compatibility - now returns dynamic label
export const DASHBOARD_REFERENCE_DATE_LABEL = 'Today'
