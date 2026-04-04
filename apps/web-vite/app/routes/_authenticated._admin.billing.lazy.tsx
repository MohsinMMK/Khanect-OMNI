import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useSuspenseQuery } from "@tanstack/react-query";
import { billingListQueryOptions } from "../lib/server-fns/billing";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_admin/billing")({
  component: BillingPage,
  pendingComponent: ContentSkeleton,
});

function BillingPage() {
  const { data } = useSuspenseQuery(billingListQueryOptions);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="mt-1 text-muted-foreground">Manage invoices and payments</p>
      </div>

      {data.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {data.records.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">No billing records</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Billing records will appear here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="divide-y">
            {data.records.map((record) => (
              <div key={record.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium">{record.patientName}</p>
                  <p className="text-sm text-muted-foreground">
                    {record.description ?? "No description"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium">₹{record.amount.toFixed(2)}</p>
                  <Badge
                    variant={
                      record.status === "paid"
                        ? "secondary"
                        : record.status === "overdue"
                          ? "destructive"
                          : "outline"
                    }
                    className="mt-1"
                  >
                    {record.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
