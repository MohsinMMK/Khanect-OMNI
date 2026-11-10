import { useId } from "react";
import { TableRow, TableCell } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardFooter, CardHeader, CardPanel, CardTitle } from "@khanect/ui";
import { Avatar, AvatarFallback, AvatarImage } from "@khanect/ui";
import { Button } from "@khanect/ui";
import {
  Menu,
  MenuPopup,
  MenuGroup,
  MenuItem,
  MenuTrigger,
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

/** Unpaid stays red (destructive); the paid states drop their tints for plain coss variants. */
function getPaymentStatus(invoice: Invoice): {
  label: string;
  variant: "secondary" | "destructive" | "outline";
} {
  if (invoice.amount_paid === 0) {
    return { label: "Unpaid", variant: "destructive" };
  }
  if (invoice.amount_paid >= invoice.total_amount) {
    return { label: "Fully paid", variant: "outline" };
  }
  return { label: "Partially paid", variant: "secondary" };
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
  const detailsId = useId();

  return (
    <>
      {/* The whole row toggles on click; the chevron Button is the keyboard control. */}
      <TableRow className="cursor-pointer" onClick={onToggle}>
        <TableCell className="font-medium">
          <div className="flex items-center gap-2">
            <span>#{invoice.invoice_number}</span>
            {isNew && <Badge variant="outline">New</Badge>}
          </div>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarImage src={invoice.patient_avatar || undefined} alt={invoice.patient_name} />
              <AvatarFallback>{getInitials(invoice.patient_name)}</AvatarFallback>
            </Avatar>
            <span className="font-medium">{invoice.patient_name}</span>
          </div>
        </TableCell>
        <TableCell className="text-center">
          <span className="text-muted-foreground">
            {paidCount}/{totalBills}
          </span>
        </TableCell>
        <TableCell className="text-muted-foreground">{formatDate(invoice.invoice_date)}</TableCell>
        <TableCell className="font-medium">{formatAmount(invoice.total_amount)}</TableCell>
        <TableCell>
          <Badge variant={status.variant}>{status.label}</Badge>
        </TableCell>
        <TableCell>
          {/* Row actions handle their own clicks; they must not also toggle the row. */}
          <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
            {pdfButton}
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Invoice ${invoice.id} actions`}
                  />
                }
              >
                <EllipsisIcon />
              </MenuTrigger>
              <MenuPopup align="end">
                <MenuGroup>
                  <MenuItem onClick={() => exportInvoiceToPdf(invoice)}>
                    <FileDownIcon />
                    Export PDF
                  </MenuItem>
                  <MenuItem>
                    <DownloadIcon />
                    Download
                  </MenuItem>
                  <MenuItem>
                    <PrinterIcon />
                    Print
                  </MenuItem>
                </MenuGroup>
              </MenuPopup>
            </Menu>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-expanded={isExpanded}
              aria-controls={isExpanded ? detailsId : undefined}
              aria-label={`Show bill details for #${invoice.invoice_number}`}
              onClick={onToggle}
            >
              {isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}
            </Button>
          </div>
        </TableCell>
      </TableRow>

      {isExpanded && (
        <TableRow id={detailsId} className="hover:bg-transparent">
          <TableCell colSpan={7}>
            <div className="flex flex-col gap-4 py-2">
              {/* Line items */}
              <Card>
                <CardHeader className="border-b">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <FileTextIcon className="size-4 text-muted-foreground" />
                    Bill Details
                  </CardTitle>
                </CardHeader>
                <CardPanel>
                  <ul className="flex flex-col divide-y">
                    {invoice.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-muted-foreground">
                            {item.description}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            Qty: {(item.quantity / 100).toFixed(2)}
                          </span>
                        </div>
                        <span className="text-sm font-medium">{formatAmount(item.total)}</span>
                      </li>
                    ))}
                  </ul>
                </CardPanel>
                <CardFooter className="border-t">
                  <dl className="flex w-full flex-col gap-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Subtotal</dt>
                      <dd>{formatAmount(invoice.subtotal)}</dd>
                    </div>
                    {invoice.tax_amount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Tax</dt>
                        <dd>{formatAmount(invoice.tax_amount)}</dd>
                      </div>
                    )}
                    {invoice.discount_amount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">Discount</dt>
                        <dd className="text-primary">-{formatAmount(invoice.discount_amount)}</dd>
                      </div>
                    )}
                    <Separator className="my-1" />
                    <div className="flex justify-between text-base font-semibold">
                      <dt>Total</dt>
                      <dd>{formatAmount(invoice.total_amount)}</dd>
                    </div>
                    {invoice.amount_paid > 0 && (
                      <>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Amount Paid</dt>
                          <dd className="text-primary">{formatAmount(invoice.amount_paid)}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-muted-foreground">Balance Due</dt>
                          <dd className="text-destructive">{formatAmount(invoice.balance_due)}</dd>
                        </div>
                      </>
                    )}
                  </dl>
                </CardFooter>
              </Card>

              {/* Actions */}
              {invoice.balance_due > 0 && (
                <div className="flex gap-2">
                  <Button onClick={() => onPaymentClick(invoice)} className="flex-1">
                    <BanknoteIcon data-icon="inline-start" />
                    Set Payment
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => exportInvoiceToPdf(invoice)}
                    aria-label="Export invoice to PDF"
                  >
                    <FileDownIcon />
                  </Button>
                  <Button variant="outline" size="icon" aria-label="Download invoice">
                    <DownloadIcon />
                  </Button>
                  <Button variant="outline" size="icon" aria-label="Print invoice">
                    <PrinterIcon />
                  </Button>
                </div>
              )}
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
