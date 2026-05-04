/**
 * Network Revenue Table — revenue comparison across hospitals.
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Download } from "@/components/icons/phosphor";
import { exportToCsv } from "../../lib/csv-export";
import type { NetworkRevenueResponse } from "@khanect/data-layer";

interface NetworkRevenueTableProps {
  data: NetworkRevenueResponse;
}

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

export function NetworkRevenueTable({ data }: NetworkRevenueTableProps) {
  const handleExport = () => {
    exportToCsv(
      `network-revenue-${new Date().toISOString().split("T")[0]}.csv`,
      data.hospitals.map((h) => ({
        hospital_id: h.hospital_id,
        hospital_name: h.hospital_name,
        invoice_count: h.invoice_count,
        total_revenue: (h.total_revenue_paisa / 100).toFixed(2),
        avg_invoice: (h.avg_invoice_value_paisa / 100).toFixed(2),
      })),
      [
        { key: "hospital_id", label: "Hospital ID" },
        { key: "hospital_name", label: "Hospital" },
        { key: "invoice_count", label: "Invoices" },
        { key: "total_revenue", label: "Total Revenue (₹)" },
        { key: "avg_invoice", label: "Avg Invoice (₹)" },
      ],
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-sm font-semibold">Revenue (30 Days)</CardTitle>
            <CardDescription>Network comparison</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="gap-1.5 h-7 text-xs" onClick={handleExport}>
              <Download className="size-3" />
              Export
            </Button>
            <Badge variant="secondary" className="text-xs">
              {formatCurrency(data.network_total_revenue_paisa)} total
            </Badge>
          </div>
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
                <p className="text-xs text-muted-foreground">{h.invoice_count} invoices</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">{formatCurrency(h.total_revenue_paisa)}</p>
                <p className="text-xs text-muted-foreground">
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
