import { createFileRoute } from '@tanstack/react-router'
import { fulfillmentInventoryQueryOptions } from '../lib/server-fns/fulfillment'
import { FULFILLMENT_INVENTORY_DEFAULT_INPUT } from '../components/tables/fulfillment-inventory-table'

export const Route = createFileRoute('/_authenticated/_fulfillment/inventory')({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(fulfillmentInventoryQueryOptions(FULFILLMENT_INVENTORY_DEFAULT_INPUT))
  },
  component: () => null,
})
