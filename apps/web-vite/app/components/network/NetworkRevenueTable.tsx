/**
 * Network Revenue Table — revenue comparison across hospitals.
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { IndianRupee } from "@/components/icons/phosphor";
import type { NetworkRevenueResponse } from "@khanect/data-layer";

interface NetworkRevenueTableProps {
  data: NetworkRevenueResponse;
}

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

export function NetworkRevenueTable({ data }: NetworkRevenueTableProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Revenue (30 Days)</CardTitle>
            <CardDescription>Network comparison</CardDescription>
          </div>
          <Badge variant="secondary" className="text-xs">
            {formatCurrency(data.network_total_revenue_paisa)} total
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          {data.hospitals.map((h) => (
            <div
              key={h.hospital_id}
              className="flex items-center justify-between rounded-lg border p-2.5"
            >
              <div>
                <p className="text-sm font-medium">{h.hospital_name}</p>
                <p className="text-[10px] text-muted-foreground">{h.invoice_count} invoices</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{formatCurrency(h.total_revenue_paisa)}</p>
                <p className="text-[10px] text-muted-foreground">
                  avg {formatCurrency(h.avg_invoice_value_paisa)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
