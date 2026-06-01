import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { Check, Receipt, Money } from "@/components/icons/hugeicons";
import type { Invoice } from "./ExpandableInvoiceRow";

interface PaymentSuccessDialogProps {
  invoice: Invoice | null;
  amount: number;
  method: string;
  isOpen: boolean;
  onClose: () => void;
  onPrint: () => void;
}

function formatAmount(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getMethodIcon(method: string) {
  switch (method) {
    case "cash":
      return <Money className="size-4" />;
    default:
      return <Receipt className="size-4" />;
  }
}

function getMethodName(method: string): string {
  const names: Record<string, string> = {
    cash: "Cash",
    card: "Credit card",
    upi: "UPI",
    qr: "QR Code",
  };
  return names[method] || method;
}

export function PaymentSuccessDialog({
  invoice,
  amount,
  method,
  isOpen,
  onClose,
  onPrint,
}: PaymentSuccessDialogProps) {
  if (!invoice) return null;

  const changeAmount = Math.max(0, amount - invoice.balance_due);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="w-16 h-16 rounded-full bg-success-subtle flex items-center justify-center mb-4">
            <Check className="size-8 text-success" />
          </div>

          <DialogHeader>
            <DialogTitle className="text-xl">Payment successfully</DialogTitle>
          </DialogHeader>

          <div className="gap-y-1 mb-6 mt-2">
            <p className="text-sm text-muted-foreground">Amount</p>
            <p className="text-3xl font-bold">{formatAmount(amount)}</p>
          </div>

          <p className="text-sm text-muted-foreground mb-6">
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}{" "}
            • Bill ID: #{invoice.invoice_number}
          </p>

          <div className="w-full rounded-3xl border bg-card p-4 mb-6 text-left">
            <h4 className="text-sm font-semibold mb-3">Payment Details</h4>
            <div className="gap-y-2 text-sm">
              {invoice.items.slice(0, 3).map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span className="text-muted-foreground">
                    {item.description} ({(item.quantity / 100).toFixed(0)})
                  </span>
                  <span>{formatAmount(item.total)}</span>
                </div>
              ))}
              {invoice.items.length > 3 && (
                <p className="text-xs text-muted-foreground">
                  +{invoice.items.length - 3} more items
                </p>
              )}
              <Separator />
              <div className="flex justify-between font-medium">
                <span>Amount paid</span>
                <span>{formatAmount(amount)}</span>
              </div>
              {changeAmount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Change money</span>
                  <span>{formatAmount(changeAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment method</span>
                <span className="flex items-center gap-1">
                  {getMethodIcon(method)}
                  {getMethodName(method)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Back to Billing
            </Button>
            <Button variant="outline" className="flex-1" onClick={onPrint}>
              <Receipt className="mr-2" data-icon="inline-start" />
              Print Receipt
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
