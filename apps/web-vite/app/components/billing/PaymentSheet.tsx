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
import { Card, CardHeader, CardPanel, CardTitle } from "@khanect/ui";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@khanect/ui";
import { Field, FieldLabel } from "@khanect/ui";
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
            <DrawerHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Bill ID</span>
                  <span className="font-semibold">#{invoice.invoice_number}</span>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon-sm" aria-label="Payment history">
                    <HistoryIcon />
                  </Button>
                  <Button variant="ghost" size="icon-sm" aria-label="More options">
                    <EllipsisIcon />
                  </Button>
                </div>
              </div>
            </DrawerHeader>

            <DrawerPanel className="flex flex-col gap-6">
              {/* Account Selector */}
              <Field>
                <FieldLabel>Select Account</FieldLabel>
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
                            {account.isDefault && <Badge variant="outline">Default</Badge>}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectPopup>
                </Select>
              </Field>

              {/* Line Items */}
              <div className="flex flex-col gap-1">
                <ul className="flex flex-col">
                  {invoice.items.map((item) => (
                    <li key={item.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <ReceiptTextIcon className="size-4 text-muted-foreground" />
                        <span className="text-sm">{item.description}</span>
                        <span className="text-xs text-muted-foreground">
                          ({(item.quantity / 100).toFixed(0)})
                        </span>
                      </div>
                      <span className="text-sm font-medium">{formatAmount(item.total)}</span>
                    </li>
                  ))}
                </ul>
                <Button variant="link" size="sm" className="self-start">
                  View Details
                </Button>
              </div>

              <Separator />

              {/* Summary */}
              <dl className="flex flex-col gap-2">
                <div className="flex justify-between text-sm">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatAmount(invoice.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-sm">
                  <dt className="text-muted-foreground">Tax</dt>
                  <dd>{formatAmount(invoice.tax_amount)}</dd>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <dt>Total</dt>
                  <dd>{formatAmount(invoice.total_amount)}</dd>
                </div>
              </dl>

              {/* Note */}
              <Field>
                <FieldLabel>Add Note (Optional)</FieldLabel>
                <Textarea
                  placeholder="Type a message..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="resize-none"
                  rows={3}
                />
              </Field>

              {/* Security Note */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ShieldCheckIcon className="size-4 text-primary" />
                <span>All your transactions are secure and fast.</span>
              </div>
            </DrawerPanel>

            {/* Override coss DrawerFooter's sm:flex-row: the label stacks above the method list. */}
            <DrawerFooter className="flex-col gap-3 sm:flex-col sm:justify-start">
              <div className="text-sm font-medium text-muted-foreground">Select a payment method</div>
              <div className="flex w-full flex-col gap-2">
                {displayedMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <Button
                      key={method.id}
                      variant="outline"
                      className="w-full justify-between h-12 sm:h-12"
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
                    variant="link"
                    size="sm"
                    className="w-full"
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
                <Button variant="ghost" size="icon" aria-label="Back" onClick={handleBack}>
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
                    className="w-full justify-between h-14 sm:h-14"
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
                <Button variant="ghost" size="icon" aria-label="Back" onClick={handleBack}>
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

              <dl className="flex flex-col gap-2">
                <dt className="text-sm font-medium">Cash</dt>
                <dd className="flex items-center gap-2">
                  <BanknoteIcon className="size-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Cash</span>
                </dd>
              </dl>

              <Field>
                <FieldLabel>Input amount</FieldLabel>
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
              </Field>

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
                className="w-full h-12 sm:h-12"
                onClick={handleCashPayment}
                disabled={!cashAmount || parseFloat(cashAmount) <= 0}
              >
                Pay
              </Button>
            </DrawerFooter>
          </>
        )}

        {step === "success" && (
          <DrawerPanel className="flex flex-col gap-6">
            <Empty className="flex-none px-0 py-6 md:py-6">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <CheckIcon />
                </EmptyMedia>
                <EmptyTitle>Payment successfully</EmptyTitle>
                <EmptyDescription className="flex flex-col items-center gap-1">
                  <span>Amount</span>
                  <span className="font-heading text-3xl font-bold text-foreground">
                    {formatAmount(parseFloat(cashAmount) * 100 || invoice.balance_due)}
                  </span>
                  <span>
                    {new Date().toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    • Bill ID: #{invoice.invoice_number}
                  </span>
                </EmptyDescription>
              </EmptyHeader>
            </Empty>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Payment Details</CardTitle>
              </CardHeader>
              <CardPanel>
                <dl className="flex flex-col gap-2 text-sm">
                  {invoice.items.slice(0, 2).map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <dt className="text-muted-foreground">
                        {item.description} ({(item.quantity / 100).toFixed(0)})
                      </dt>
                      <dd>{formatAmount(item.total)}</dd>
                    </div>
                  ))}
                  <Separator />
                  <div className="flex justify-between font-medium">
                    <dt>Amount paid</dt>
                    <dd>{formatAmount(parseFloat(cashAmount) * 100 || invoice.balance_due)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Change money</dt>
                    <dd>
                      {formatAmount(
                        Math.max(
                          0,
                          (parseFloat(cashAmount) * 100 || invoice.balance_due) - invoice.balance_due,
                        ),
                      )}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Payment method</dt>
                    <dd className="flex items-center gap-1">
                      <BanknoteIcon className="size-3" /> Cash
                    </dd>
                  </div>
                </dl>
              </CardPanel>
            </Card>

            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1" onClick={resetAndClose}>
                Back to Billing
              </Button>
              <Button variant="outline" className="flex-1">
                <ReceiptTextIcon data-icon="inline-start" />
                Print Receipt
              </Button>
            </div>
          </DrawerPanel>
        )}
      </DrawerPopup>
    </Drawer>
  );
}
