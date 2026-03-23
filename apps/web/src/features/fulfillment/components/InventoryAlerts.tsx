
"use client"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle, Package, RefreshCw } from "@/components/icons/phosphor"

const inventoryItems = [
  { id: 1, name: "Amoxicillin 500mg", stock: 45, threshold: 100, status: "LOW" },
  { id: 2, name: "Surgical Kit B", stock: 2, threshold: 10, status: "CRITICAL" },
  { id: 3, name: "IV Saline 1000ml", stock: 120, threshold: 150, status: "OK" },
  { id: 4, name: "Syringes 10ml", stock: 50, threshold: 200, status: "LOW" },
]

const statusBorderClasses: Record<string, string> = {
  CRITICAL: 'border-l-destructive',
  LOW: 'border-l-warning',
  OK: 'border-l-success',
}

const statusTextClasses: Record<string, string> = {
  CRITICAL: 'text-destructive',
  LOW: 'text-warning',
  OK: 'text-success',
}

export function InventoryAlerts() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {inventoryItems.map((item) => (
        <Card 
          key={item.id} 
          className={cn('border-l-4', statusBorderClasses[item.status])}
        >
          <CardHeader className="flex flex-row items-center justify-between flex flex-col gap-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {item.name}
            </CardTitle>
            {item.status === 'CRITICAL' ? (
                <AlertTriangle className={cn('h-4 w-4', statusTextClasses[item.status])} />
            ) : item.status === 'LOW' ? (
                <Package className={cn('h-4 w-4', statusTextClasses[item.status])} />
            ) : (
                <Package className={cn('h-4 w-4', statusTextClasses[item.status])} />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{item.stock}</div>
            <p className="text-xs text-muted-foreground">
              Threshold: {item.threshold} units
            </p>
            <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" className="w-full h-7 text-xs">
                    Reorder
                </Button>
            </div>
          </CardContent>
        </Card>
      ))}
       <Card className="flex flex-col items-center justify-center border-dashed bg-muted/60">
            <CardContent className="flex flex-col items-center justify-center py-6 text-center">
                <RefreshCw className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-muted-foreground">Sync Inventory</p>
            </CardContent>
       </Card>
    </div>
  )
}
