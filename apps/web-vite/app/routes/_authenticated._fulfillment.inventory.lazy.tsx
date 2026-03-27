import { createLazyFileRoute } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { fulfillmentInventoryQueryOptions } from '../lib/server-fns/fulfillment'
import { Package, Warning, Plus, MagnifyingGlass } from '@phosphor-icons/react'
import { useState } from 'react'

export const Route = createLazyFileRoute('/_authenticated/_fulfillment/inventory')({
  component: FulfillmentInventoryPage,
})

function FulfillmentInventoryPage() {
  const { data: inventoryResult } = useSuspenseQuery(fulfillmentInventoryQueryOptions)
  const [searchQuery, setSearchQuery] = useState('')

  const lowStockItems = inventoryResult.items.filter(
    (item) => item.quantity <= item.min_quantity
  )

  const filteredItems = inventoryResult.items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground mt-1">
            Track stock levels and reorder supplies
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" />
          Add Item
        </button>
      </div>

      {inventoryResult.warning && (
        <div className="rounded-lg border border-warning/50 bg-warning/10 px-4 py-3 text-sm text-warning">
          {inventoryResult.warning}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Items</p>
              <p className="text-2xl font-bold">{inventoryResult.items.length}</p>
            </div>
            <Package className="h-8 w-8 text-muted-foreground" weight="duotone" />
          </div>
        </div>

        <div className="rounded-xl border border-l-4 border-l-warning bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Low Stock</p>
              <p className="text-2xl font-bold">{lowStockItems.length}</p>
            </div>
            <Warning className="h-8 w-8 text-warning" weight="duotone" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">Below minimum threshold</p>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Categories</p>
              <p className="text-2xl font-bold">
                {new Set(inventoryResult.items.map((i) => i.category)).size}
              </p>
            </div>
            <Package className="h-8 w-8 text-muted-foreground" weight="duotone" />
          </div>
        </div>
      </div>

      {lowStockItems.length > 0 && (
        <div className="rounded-xl border border-warning/50 bg-warning/5 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Warning className="h-5 w-5 text-warning" />
            Low Stock Alerts
          </h2>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {lowStockItems.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-card border">
                <div>
                  <p className="text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-warning">
                    {item.quantity} {item.unit}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    min: {item.min_quantity}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">All Inventory</h2>
          <div className="relative">
            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-lg border bg-background text-sm w-64"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            {searchQuery ? 'No items match your search' : 'No inventory items found'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Name</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Category</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Quantity</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Min</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => {
                  const isLowStock = item.quantity <= item.min_quantity
                  return (
                    <tr key={item.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 px-4 text-sm font-medium">{item.name}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{item.category}</td>
                      <td className="py-3 px-4 text-sm text-right">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-muted-foreground">
                        {item.min_quantity}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          isLowStock ? 'bg-warning/10 text-warning' : 'bg-green-100 text-green-700'
                        }`}>
                          {isLowStock ? 'Low Stock' : 'OK'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
