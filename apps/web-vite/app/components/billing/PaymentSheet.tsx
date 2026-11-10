import { useState } from "react";
import {
  Drawer,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@khanect/ui";
import { Select, SelectPopup, SelectItem, SelectTrigger, SelectValue } from "@khanect/ui";
import { Button } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Separator } from "@khanect/ui";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@khanect/ui";
import { Textarea } from "@khanect/ui";
import {
  BanknoteIcon,
  BuildingIcon,
  CheckIcon,
  ChevronLeftIcon,
  CreditCardIcon,
  EllipsisIcon,
  HistoryIcon,
  QrCodeIcon,
  ReceiptTextIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  WalletIcon,
} from "lucide-react";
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
  { id: "free-cash", name: "Free cash", isDefault: true, icon: WalletIcon },
  { id: "drug-purchase", name: "Drug purchase", icon: BuildingIcon },
  { id: "treatment-fund", name: "Treatment fund", icon: ReceiptTextIcon },
  { id: "stock-fund", name: "Stock fund", icon: BuildingIcon },
];

const ACCOUNT_ITEMS = ACCOUNTS.map((account) => ({ label: account.name, value: account.id }));

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ElementType;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  { id: "cash", name: "Cash", icon: BanknoteIcon },
  { id: "card", name: "Credit card", icon: CreditCardIcon },
  { id: "upi", name: "UPI", icon: SmartphoneIcon },
  { id: "qr", name: "QR Code", icon: QrCodeIcon },
];

function formatAmount(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function PaymentSheet({ invoice, isOpen, onClose, onPaymentComplete }: PaymentSheetProps) {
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

  const displayedMethods = showMoreMethods ? PAYMENT_METHODS : PAYMENT_METHODS.slice(0, 2);

  return (
    <Drawer open={isOpen} onOpenChange={(open) => !open && resetAndClose()} position="right">
      <DrawerPopup showCloseButton className="w-full sm:max-w-md flex flex-col">
        {step === "details" && (
          <>
            <DrawerHeader className="gap-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Bill ID</span>
                  <span className="font-semibold">#{invoice.invoice_number}</span>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="size-8">
                    <HistoryIcon data-icon="inline-start" />
                  </Button>
                  <Button variant="ghost" size="icon" className="size-8">
                    <EllipsisIcon data-icon="inline-start" />
                  </Button>
                </div>
              </div>
            </DrawerHeader>

            <DrawerPanel className="flex flex-col gap-6">
              {/* Account Selector */}
              <div className="gap-y-2">
                <label className="text-sm font-medium">Select Account</label>
                <Select
                  items={ACCOUNT_ITEMS}
                  value={selectedAccount}
                  onValueChange={(value) => value && setSelectedAccount(value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectPopup>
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
                  </SelectPopup>
                </Select>
              </div>

              {/* Line Items */}
              <div className="gap-y-3">
                {invoice.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <ReceiptTextIcon className="size-4 text-muted-foreground" />
                      <span className="text-sm">{item.description}</span>
                      <span className="text-xs text-muted-foreground">
                        ({(item.quantity / 100).toFixed(0)})
                      </span>
                    </div>
                    <span className="text-sm font-medium">{formatAmount(item.total)}</span>
                  </div>
                ))}
                <Button variant="ghost" size="sm" className="text-primary">
                  View Details
                </Button>
              </div>

              <Separator />

              {/* Summary */}
              <div className="gap-y-2">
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
              <div className="gap-y-2">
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
                <ShieldCheckIcon className="size-4 text-primary" />
                <span>All your transactions are secure and fast.</span>
              </div>
            </DrawerPanel>

            {/* Override coss DrawerFooter's sm:flex-row: the label stacks above the method list. */}
            <DrawerFooter className="flex-col gap-3 sm:flex-col sm:justify-start">
              <div className="text-sm font-medium text-muted-foreground">
                SELECT A PAYMENT METHOD
              </div>
              <div className="flex w-full flex-col gap-2">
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
                        <Icon data-icon="inline-start" />
                        {method.name}
                      </span>
                      <ChevronLeftIcon className="rotate-180" data-icon="inline-end" />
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
            </DrawerFooter>
          </>
        )}

        {step === "method" && (
          <>
            <DrawerHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <ChevronLeftIcon data-icon="inline-start" />
                </Button>
                <DrawerTitle>Select Payment Method</DrawerTitle>
              </div>
            </DrawerHeader>
            <DrawerPanel className="flex flex-col gap-3">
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
                      <Icon data-icon="inline-start" />
                      {method.name}
                    </span>
                    {selectedMethod === method.id && <CheckIcon data-icon="inline-end" />}
                  </Button>
                );
              })}
            </DrawerPanel>
          </>
        )}

        {step === "cash-form" && (
          <>
            <DrawerHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={handleBack}>
                  <ChevronLeftIcon data-icon="inline-start" />
                </Button>
                <DrawerTitle>Cash Payment</DrawerTitle>
              </div>
            </DrawerHeader>
            <DrawerPanel className="flex flex-col gap-6">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold">Total Payment</span>
                <span className="text-2xl font-bold">{formatAmount(invoice.balance_due)}</span>
              </div>

              <div className="gap-y-2">
                <label className="text-sm font-medium">Cash</label>
                <div className="flex items-center gap-2">
                  <BanknoteIcon className="size-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Cash</span>
                </div>
              </div>

              <div className="gap-y-2">
                <label className="text-sm font-medium">Input amount</label>
                <InputGroup>
                  <InputGroupAddon>
                    <InputGroupText>₹</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput
                    type="number"
                    value={cashAmount}
                    onChange={(e) => setCashAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </InputGroup>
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
            </DrawerPanel>
            <DrawerFooter>
              <Button
                className="w-full h-12"
                onClick={handleCashPayment}
                disabled={!cashAmount || parseFloat(cashAmount) <= 0}
              >
                Pay
              </Button>
            </DrawerFooter>
          </>
        )}

        {step === "success" && (
          <DrawerPanel className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <CheckIcon className="size-10 text-primary" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Payment successfully</h3>
            <div className="gap-y-1 mb-8">
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="text-3xl font-bold text-muted-foreground">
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

            <div className="w-full rounded-3xl border bg-card p-4 mb-6">
              <h4 className="text-sm font-semibold mb-4">Payment Details</h4>
              <div className="gap-y-2 text-sm">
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
                  <span>{formatAmount(parseFloat(cashAmount) * 100 || invoice.balance_due)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Change money</span>
                  <span>
                    {formatAmount(
                      Math.max(
                        0,
                        (parseFloat(cashAmount) * 100 || invoice.balance_due) - invoice.balance_due,
                      ),
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment method</span>
                  <span className="flex items-center gap-1">
                    <BanknoteIcon className="size-3" /> Cash
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1" onClick={resetAndClose}>
                Back to Billing
              </Button>
              <Button variant="outline" className="flex-1">
                <ReceiptTextIcon className="mr-2" data-icon="inline-start" />
                Print Receipt
              </Button>
            </div>
          </DrawerPanel>
        )}
      </DrawerPopup>
    </Drawer>
  );
}
