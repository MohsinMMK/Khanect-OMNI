/**
 * Network Revenue Table — revenue comparison across hospitals.
 */

import {
  Card,
  CardPanel,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  toastManager,
} from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { ArrowUpDownIcon, DownloadIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import type { NetworkRevenueResponse } from "@khanect/data-layer";
import { useState, useMemo } from "react";

interface NetworkRevenueTableProps {
  data: NetworkRevenueResponse;
}

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

export function NetworkRevenueTable({ data }: NetworkRevenueTableProps) {
  const [sortBy, setSortBy] = useState<"revenue" | "invoices" | "name">("revenue");
  const [sortDesc, setSortDesc] = useState(true);

  const sortedHospitals = useMemo(() => {
    const arr = [...data.hospitals];
    arr.sort((a, b) => {
      let diff = 0;
      if (sortBy === "revenue") diff = a.total_revenue_paisa - b.total_revenue_paisa;
      else if (sortBy === "invoices") diff = a.invoice_count - b.invoice_count;
      else diff = a.hospital_name.localeCompare(b.hospital_name);
      return sortDesc ? -diff : diff;
    });
    return arr;
  }, [data.hospitals, sortBy, sortDesc]);

  const handleSort = (key: "revenue" | "invoices" | "name") => {
    if (sortBy === key) {
      setSortDesc((d) => !d);
    } else {
      setSortBy(key);
      setSortDesc(key !== "name");
    }
  };

  const handleExport = () => {
    exportToCsv(
      `network-revenue-${new Date().toISOString().split("T")[0]}.csv`,
      sortedHospitals.map((h) => ({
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
    toastManager.add({ type: "success", title: `Exported ${sortedHospitals.length} hospitals` });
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
            <div className="hidden sm:flex items-center gap-1">
              <Button
                variant={sortBy === "name" ? "secondary" : "ghost"}
                size="sm"
                className="h-6 text-xs px-2"
                onClick={() => handleSort("name")}
              >
                Name
                {sortBy === "name" && <ArrowUpDownIcon data-icon="inline-end" />}
              </Button>
              <Button
                variant={sortBy === "revenue" ? "secondary" : "ghost"}
                size="sm"
                className="h-6 text-xs px-2"
                onClick={() => handleSort("revenue")}
              >
                Revenue
                {sortBy === "revenue" && <ArrowUpDownIcon data-icon="inline-end" />}
              </Button>
              <Button
                variant={sortBy === "invoices" ? "secondary" : "ghost"}
                size="sm"
                className="h-6 text-xs px-2"
                onClick={() => handleSort("invoices")}
              >
                Invoices
                {sortBy === "invoices" && <ArrowUpDownIcon data-icon="inline-end" />}
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 h-7 text-xs"
              onClick={handleExport}
            >
              <DownloadIcon data-icon="inline-start" />
              Export
            </Button>
            <Badge variant="secondary" className="text-xs">
              {formatCurrency(data.network_total_revenue_paisa)} total
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardPanel>
        <div className="flex flex-col gap-2">
          {sortedHospitals.map((h) => (
            <div
              key={h.hospital_id}
              className="flex items-center justify-between rounded-lg border p-2.5"
            >
              <div>
                <p className="text-sm font-medium text-muted-foreground">{h.hospital_name}</p>
                <p className="text-xs text-muted-foreground">{h.invoice_count} invoices</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-muted-foreground">{formatCurrency(h.total_revenue_paisa)}</p>
                <p className="text-xs text-muted-foreground">
                  avg {formatCurrency(h.avg_invoice_value_paisa)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardPanel>
    </Card>
  );
}
