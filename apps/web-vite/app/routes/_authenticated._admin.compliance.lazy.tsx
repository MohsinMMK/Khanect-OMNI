import { createLazyFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { complianceListQueryOptions } from "../lib/server-fns/compliance";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/compliance")({
  component: CompliancePage,
  pendingComponent: ContentSkeleton,
});

function CompliancePage() {
  const pathname = useRouterState().location.pathname.replace(/\/$/, "");

  if (pathname !== "/compliance") {
    return <Outlet />;
  }

  return <ComplianceListContent />;
}

function ComplianceListContent() {
  const { data } = useQuery({
    ...complianceListQueryOptions,
    enabled: typeof window !== "undefined",
  });

  // Handle loading state
  if (!data) {
    return (
      <PageSurface>
        <PageHeader title={"Compliance"} description={"Monitor DPDP and ABDM compliance"} />
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">Loading...</h3>
            </div>
          </CardContent>
        </Card>
      </PageSurface>
    );
  }

  return (
    <PageSurface>
      <PageHeader title={"Compliance"} description={"Monitor DPDP and ABDM compliance"} />

      {data.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {data.items.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">No compliance items</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Compliance items will appear here.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="divide-y">
            {data.items.map((item) => (
              <div key={item.id} className="p-4">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-medium">{item.title}</h3>
                  <Badge
                    variant={
                      item.status === "compliant"
                        ? "secondary"
                        : item.status === "non_compliant"
                          ? "destructive"
                          : "outline"
                    }
                  >
                    {item.status.replace("_", " ")}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{item.category}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Last checked: {new Date(item.lastChecked).toLocaleDateString()}</span>
                  <span>Due: {item.dueDate}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </PageSurface>
  );
}
