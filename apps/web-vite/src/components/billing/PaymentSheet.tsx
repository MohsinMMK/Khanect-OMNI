import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@khanect/ui";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { Textarea } from "@khanect/ui";
import {
  Money,
  CreditCard,
  Check,
  CaretLeft,
  Receipt,
  Wallet,
  Building,
  DeviceMobile,
  QrCode,
  ClockCounterClockwise,
  DotsThree,
  ShieldCheck,
} from "@phosphor-icons/react";
import type { Invoice } from "./ExpandableInvoiceRow";

interface PaymentSheetProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: (amount: number, method: string) => void;
}

type PaymentStep = "details" | "method" | "cash-form" | "success";

interface Account {
  id: string;
  name: string;
  isDefault?: boolean;
  icon: React.ElementType;
}

const ACCOUNTS: Account[] = [
  { id: "free-cash", name: "Free cash", isDefault: true, icon: Wallet },
  { id: "drug-purchase", name: "Drug purchase", icon: Building },
  { id: "treatment-fund", name: "Treatment fund", icon: Receipt },
  { id: "stock-fund", name: "Stock fund", icon: Building },
];

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ElementType;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "cash", name: "Cash", icon: Money },
  { id: "card", name: "Credit card", icon: CreditCard },
  { id: "upi", name: "UPI", icon: DeviceMobile },
  { id: "qr", name: "QR Code", icon: QrCode },
];

function formatAmount(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PaymentSheet({
  invoice,
  isOpen,
  onClose,
  onPaymentComplete,
}: PaymentSheetProps) {
  const [step, setStep] = useState<PaymentStep>("details");
  const [selectedAccount, setSelectedAccount] = useState<string>("free-cash");
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [cashAmount, setCashAmount] = useState<string>("");
  const [note, setNote] = useState<string>("");
  const [showMoreMethods, setShowMoreMethods] = useState(false);

  if (!invoice) return null;

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    if (methodId === "cash") {
      setStep("cash-form");
      setCashAmount((invoice.balance_due / 100).toFixed(2));
    }
  };

  const handleCashPayment = () => {
    const amount = parseFloat(cashAmount) * 100;
    if (amount > 0) {
      onPaymentComplete(amount, "cash");
      setStep("success");
    }
  };

  const handleBack = () => {
    if (step === "cash-form") {
      setStep("method");
      setSelectedMethod("");
    } else if (step === "method") {
      setStep("details");
    }
  };

  const resetAndClose = () => {
    setStep("details");
    setSelectedAccount("free-cash");
    setSelectedMethod("");
    setCashAmount("");
    setNote("");
    setShowMoreMethods(false);
    onClose();
  };

  const displayedMethods = showMoreMethods
    ? PAYMENT_METHODS
    : PAYMENT_METHODS.slice(0, 2);

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && resetAndClose()}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        {step === "details" && (
          <>
            <SheetHeader className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Bill ID</span>
                  <span className="font-semibold">#{invoice.invoice_number}</span>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="size-8">
                    <ClockCounterClockwise className="size-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="size-8">
                    <DotsThree className="size-4" />
                  </Button>
                </div>
              </div>
            </SheetHeader>

            <div className="flex-1 space-y-6 py-6">
              {/* Account Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Select Account</label>
                <Select value={selectedAccount} onValueChange={(value) => value && setSelectedAccount(value)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNTS.map((account) => {
                      const Icon = account.icon;
                      return (
                        <SelectItem key={account.id} value={account.id}>
                          <div className="flex items-center gap-2">
                            <Icon className="size-4" />
                            <span>{account.name}</span>
                            {account.isDefault && (
                              <Badge variant="outline" className="text-xs">
                                DEFAULT
                              </Badge>
                            )}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* Line Items */}
              <div className="space-y-3">
                {invoice.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-3">
                      <Receipt className="size-4 text-muted-foreground" />
                      <span className="text-sm">{item.description}</span>
                      <span className="text-xs text-muted-foreground">
                        ({(item.quantity / 100).toFixed(0)})
                      </span>
                    </div>
                    <span className="text-sm font-medium">
                      {formatAmount(item.total)}
                    </span>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="text-primary">
                  View Details
                </Button>
              </div>

              <Separator />

              {/* Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatAmount(invoice.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <div className="flex items-center gap-1">
                    <span>{formatAmount(invoice.tax_amount)}</span>
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatAmount(invoice.total_amount)}</span>
                </div>
              </div>

              {/* Note */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Add Note (Optional)</label>
                <Textarea
                  placeholder="Type a message..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="resize-none"
                  rows={3}
                />
              </div>

              {/* Security Note */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="size-4 text-emerald-500" />
                <span>All your transactions are secure and fast.</span>
              </div>
            </div>

            <SheetFooter className="flex-col gap-3">
              <div className="text-sm font-medium text-muted-foreground mb-2">
                SELECT A PAYMENT METHOD
              </div>
              <div className="space-y-2 w-full">
                {displayedMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <Button
                      key={method.id}
                      variant="outline"
                      className="w-full justify-between h-12"
                      onClick={() => handleMethodSelect(method.id)}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="size-5" />
                        {method.name}
                      </span>
                      <CaretLeft className="size-4 rotate-180" />
                    </Button>
                  );
                })}
                {!showMoreMethods && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full text-primary"
                    onClick={() => setShowMoreMethods(true)}
                  >
                    Show More
                  </Button>
                )}
              </div>
            </SheetFooter>
          </>
        )}

        {step === "method" && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <CaretLeft className="size-4" />
                </Button>
                <SheetTitle>Select Payment Method</SheetTitle>
              </div>
            </SheetHeader>
            <div className="flex-1 py-6 space-y-3">
              {PAYMENT_METHODS.map((method) => {
                const Icon = method.icon;
                return (
                  <Button
                    key={method.id}
                    variant={selectedMethod === method.id ? "default" : "outline"}
                    className="w-full justify-between h-14"
                    onClick={() => handleMethodSelect(method.id)}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="size-5" />
                      {method.name}
                    </span>
                    {selectedMethod === method.id && <Check className="size-4" />}
                  </Button>
                );
              })}
            </div>
          </>
        )}

        {step === "cash-form" && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <CaretLeft className="size-4" />
                </Button>
                <SheetTitle>Cash Payment</SheetTitle>
              </div>
            </SheetHeader>
            <div className="flex-1 py-6 space-y-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total Payment</span>
                <span className="text-2xl font-bold">
                  {formatAmount(invoice.balance_due)}
                </span>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Cash</label>
                <div className="flex items-center gap-2">
                  <Money className="size-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Cash</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Input amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    ₹
                  </span>
                  <Input
                    type="number"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                    className="pl-8"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {[20, 30, 50, 100].map((amount) => (
                  <Button
                    key={amount}
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setCashAmount(amount.toString())}
                  >
                    ₹{amount}
                  </Button>
                ))}
              </div>
            </div>
            <SheetFooter>
              <Button
                className="w-full h-12"
                onClick={handleCashPayment}
                disabled={!cashAmount || parseFloat(cashAmount) <= 0}
              >
                Pay
              </Button>
            </SheetFooter>
          </>
        )}

        {step === "success" && (
          <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
              <Check className="size-10 text-emerald-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Payment successfully</h3>
            <div className="space-y-1 mb-8">
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="text-3xl font-bold">
                {formatAmount(parseFloat(cashAmount) * 100 || invoice.balance_due)}
              </p>
            </div>
            <div className="text-sm text-muted-foreground mb-8">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}{" "}
              • Bill ID: #{invoice.invoice_number}
            </div>

            <div className="w-full rounded-lg border bg-card p-4 mb-6">
              <h4 className="text-sm font-semibold mb-4">Payment Details</h4>
              <div className="space-y-2 text-sm">
                {invoice.items.slice(0, 2).map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span className="text-muted-foreground">
                      {item.description} ({(item.quantity / 100).toFixed(0)})
                    </span>
                    <span>{formatAmount(item.total)}</span>
                  </div>
                ))}
                <Separator />
                <div className="flex justify-between font-medium">
                  <span>Amount paid</span>
                  <span>
                    {formatAmount(parseFloat(cashAmount) * 100 || invoice.balance_due)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Change money</span>
                  <span>
                    {formatAmount(
                      Math.max(
                        0,
                        (parseFloat(cashAmount) * 100 || invoice.balance_due) -
                          invoice.balance_due
                      )
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment method</span>
                  <span className="flex items-center gap-1">
                    <Money className="size-3" /> Cash
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1" onClick={resetAndClose}>
                Back to Billing
              </Button>
              <Button variant="outline" className="flex-1">
                <Receipt className="size-4 mr-2" />
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
