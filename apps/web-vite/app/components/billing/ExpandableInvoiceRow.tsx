import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@khanect/ui";
import { TableRow, TableCell } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@khanect/ui";
import { Separator } from "@khanect/ui";
import {
  BanknoteIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DownloadIcon,
  EllipsisIcon,
  FileDownIcon,
  FileTextIcon,
  PrinterIcon,
} from "lucide-react";
import { exportInvoiceToPdf } from "@/lib/billing/export-invoice";
import { cn } from "@khanect/ui";

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  patient_id: string;
  patient_name: string;
  patient_avatar: string | null;
  invoice_date: string;
  due_date: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  amount_paid: number;
  balance_due: number;
  status: string;
  currency: string;
  items: InvoiceItem[];
  created_at: string;
}

interface ExpandableInvoiceRowProps {
  invoice: Invoice;
  isExpanded: boolean;
  onToggle: () => void;
  onPaymentClick: (invoice: Invoice) => void;
  isNew?: boolean;
  pdfButton?: React.ReactNode;
}

function formatAmount(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function getPaymentStatus(invoice: Invoice): {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  className?: string;
} {
  if (invoice.amount_paid === 0) {
    return {
      label: "UNPAID",
      variant: "destructive",
    };
  }
  if (invoice.amount_paid >= invoice.total_amount) {
    return {
      label: "FULLY PAID",
      variant: "default",
      className: "bg-primary/10 text-primary hover:bg-primary/10",
    };
  }
  return {
    label: "PARTIALLY PAID",
    variant: "secondary",
    className: "bg-muted text-muted-foreground hover:bg-muted",
  };
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function ExpandableInvoiceRow({
  invoice,
  isExpanded,
  onToggle,
  onPaymentClick,
  isNew,
  pdfButton,
}: ExpandableInvoiceRowProps) {
  const status = getPaymentStatus(invoice);
  const paidCount = invoice.amount_paid > 0 ? 1 : 0;
  const totalBills = invoice.items.length || 1;

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <CollapsibleTrigger>
        <TableRow
          className={cn(
            "cursor-pointer transition-colors hover:bg-muted/50",
            isExpanded && "bg-muted/50",
          )}
        >
          <TableCell className="font-medium">
            <div className="flex items-center gap-2">
              <span>#{invoice.invoice_number}</span>
              {isNew && (
                <Badge
                  variant="outline"
                  className="text-xs bg-muted text-muted-foreground border-border/20"
                >
                  NEW
                </Badge>
              )}
            </div>
          </TableCell>
          <TableCell>
            <div className="flex items-center gap-3">
              <Avatar className="size-8">
                <AvatarImage src={invoice.patient_avatar || undefined} alt={invoice.patient_name} />
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {getInitials(invoice.patient_name)}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium">{invoice.patient_name}</span>
            </div>
          </TableCell>
          <TableCell className="text-center">
            <span className="text-muted-foreground">
              {paidCount}/{totalBills}
            </span>
          </TableCell>
          <TableCell className="text-muted-foreground">
            {formatDate(invoice.invoice_date)}
          </TableCell>
          <TableCell className="font-medium">{formatAmount(invoice.total_amount)}</TableCell>
          <TableCell>
            <Badge variant={status.variant} className={cn("text-xs", status.className)}>
              {status.label}
            </Badge>
          </TableCell>
          <TableCell>
            <div className="flex items-center justify-end gap-2">
              {pdfButton}
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Invoice ${invoice.id} actions`}
                    />
                  }
                >
                  <EllipsisIcon data-icon="inline-start" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        exportInvoiceToPdf(invoice);
                      }}
                    >
                      <FileDownIcon className="mr-2" />
                      Export PDF
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                      <DownloadIcon className="mr-2" />
                      Download
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                      <PrinterIcon className="mr-2" />
                      Print
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="ghost" size="icon" className="size-8">
                {isExpanded ? (
                  <ChevronUpIcon data-icon="inline-end" />
                ) : (
                  <ChevronDownIcon data-icon="inline-end" />
                )}
              </Button>
            </div>
          </TableCell>
        </TableRow>
      </CollapsibleTrigger>

      <CollapsibleContent>
        <TableRow className="bg-muted/30 hover:bg-muted/30">
          <TableCell colSpan={7} className="p-0">
            <div className="px-4 py-4">
              {/* Line Items */}
              <div className="rounded-3xl border bg-card">
                <div className="px-4 py-3 border-b bg-muted/50">
                  <h4 className="text-sm font-semibold flex items-center gap-2">
                    <FileTextIcon className="size-4 text-muted-foreground" />
                    Bill Details
                  </h4>
                </div>
                <div className="divide-y">
                  {invoice.items.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-muted-foreground">•</span>
                        <div>
                          <p className="text-sm font-medium">{item.description}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {(item.quantity / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm font-medium">{formatAmount(item.total)}</span>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-3 border-t bg-muted/30">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatAmount(invoice.subtotal)}</span>
                  </div>
                  {invoice.tax_amount > 0 && (
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Tax</span>
                      <span>{formatAmount(invoice.tax_amount)}</span>
                    </div>
                  )}
                  {invoice.discount_amount > 0 && (
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-primary">-{formatAmount(invoice.discount_amount)}</span>
                    </div>
                  )}
                  <Separator className="my-2" />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatAmount(invoice.total_amount)}</span>
                  </div>
                  {invoice.amount_paid > 0 && (
                    <>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-muted-foreground">Amount Paid</span>
                        <span className="text-primary">{formatAmount(invoice.amount_paid)}</span>
                      </div>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-muted-foreground">Balance Due</span>
                        <span className="text-destructive">
                          {formatAmount(invoice.balance_due)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Actions */}
              {invoice.balance_due > 0 && (
                <div className="flex gap-2 mt-4">
                  <Button onClick={() => onPaymentClick(invoice)} className="flex-1">
                    <BanknoteIcon className="mr-2" data-icon="inline-end" />
                    Set Payment
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      exportInvoiceToPdf(invoice);
                    }}
                    aria-label="Export invoice to PDF"
                  >
                    <FileDownIcon data-icon="inline-end" />
                  </Button>
                  <Button variant="outline" size="icon">
                    <DownloadIcon data-icon="inline-start" />
                  </Button>
                  <Button variant="outline" size="icon">
                    <PrinterIcon data-icon="inline-start" />
                  </Button>
                </div>
              )}
            </div>
          </TableCell>
        </TableRow>
      </CollapsibleContent>
    </Collapsible>
  );
}
