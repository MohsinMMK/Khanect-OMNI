/**
 * Network Revenue Table — revenue comparison across hospitals.
 *
 * coss card table in a CardFrame (Cal.com members page / p-table-4): sorting lives on the
 * column headers, which carry `aria-sort`.
 */

import {
  Badge,
  Button,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toastManager,
} from "@khanect/ui";
import { ChevronDownIcon, ChevronUpIcon, DownloadIcon } from "lucide-react";
import { exportToCsv } from "../../lib/csv-export";
import type { NetworkRevenueResponse } from "@khanect/data-layer";
import { useState, useMemo } from "react";

interface NetworkRevenueTableProps {
  data: NetworkRevenueResponse;
}

type SortKey = "revenue" | "invoices" | "name";

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

export function NetworkRevenueTable({ data }: NetworkRevenueTableProps) {
  const [sortBy, setSortBy] = useState<SortKey>("revenue");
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

  const handleSort = (key: SortKey) => {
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

  const sortableHead = (key: SortKey, label: string, className?: string) => {
    const active = sortBy === key;
    const SortIcon = sortDesc ? ChevronDownIcon : ChevronUpIcon;
    return (
      <TableHead
        className={className}
        aria-sort={active ? (sortDesc ? "descending" : "ascending") : undefined}
      >
        <Button variant="ghost" size="xs" className="-mx-2" onClick={() => handleSort(key)}>
          {label}
          {active && <SortIcon data-icon="inline-end" aria-hidden="true" />}
        </Button>
      </TableHead>
    );
  };

  return (
    <CardFrame>
      <CardFrameHeader>
        <CardFrameTitle>Revenue (30 Days)</CardFrameTitle>
        <CardFrameDescription>Network comparison</CardFrameDescription>
        <CardFrameAction className="flex items-center gap-2">
          <Badge variant="secondary">
            {formatCurrency(data.network_total_revenue_paisa)} total
          </Badge>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <DownloadIcon data-icon="inline-start" />
            Export
          </Button>
        </CardFrameAction>
      </CardFrameHeader>
      <Table variant="card">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {sortableHead("name", "Hospital")}
            {sortableHead("invoices", "Invoices", "text-right")}
            {sortableHead("revenue", "Revenue", "text-right")}
            <TableHead className="text-right">Avg invoice</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedHospitals.map((h) => (
            <TableRow key={h.hospital_id}>
              <TableCell className="font-medium">{h.hospital_name}</TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {h.invoice_count}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatCurrency(h.total_revenue_paisa)}
              </TableCell>
              <TableCell className="text-right tabular-nums text-muted-foreground">
                {formatCurrency(h.avg_invoice_value_paisa)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </CardFrame>
  );
}
