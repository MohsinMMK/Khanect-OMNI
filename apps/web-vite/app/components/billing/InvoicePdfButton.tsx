import { Button } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { FileDownIcon } from "lucide-react";
import { exportInvoiceToPdf } from "@/lib/billing/export-invoice";
import type { Invoice } from "./ExpandableInvoiceRow";

interface InvoicePdfButtonProps {
  invoice: Invoice;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "icon" | "icon-xs";
  className?: string;
}

export function InvoicePdfButton({
  invoice,
  variant = "ghost",
  size = "icon",
  className,
}: InvoicePdfButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      className={cn(className)}
      onClick={(e) => {
        e.stopPropagation();
        exportInvoiceToPdf(invoice);
      }}
      aria-label="Export invoice to PDF"
      title="Export PDF"
    >
      <FileDownIcon data-icon="inline-end" />
    </Button>
  );
}
