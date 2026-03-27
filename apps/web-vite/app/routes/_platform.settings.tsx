import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_platform/settings')({
  loader: async ({ context }) => {
    // Settings loads minimal context from parent layout
    // No data prefetch needed for settings form
    return { session: context.session }
  },
  component: () => null, // Lazy loaded via .lazy.tsx
})
