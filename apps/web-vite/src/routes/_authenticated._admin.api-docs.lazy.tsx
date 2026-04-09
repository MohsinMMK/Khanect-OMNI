import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_admin/api-docs")({
  component: APIDocsPage,
  pendingComponent: ContentSkeleton,
});

function APIDocsPage() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">API Documentation</h1>
        <p className="mt-1 text-muted-foreground">Reference documentation for the Khanect API</p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-6 py-6">
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Authentication</h2>
            <p className="text-sm text-muted-foreground">
              All API requests require authentication via JWT bearer token in the Authorization
              header.
            </p>
            <code className="block rounded-lg bg-muted p-3 text-sm">
              Authorization: Bearer {"<your-jwt-token>"}
            </code>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Base URL</h2>
            <code className="block rounded-lg bg-muted p-3 text-sm">
              https://api.khanect.com/v1
            </code>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Endpoints</h2>
            <div className="flex flex-col gap-3">
              <Endpoint method="GET" path="/patients" description="List all patients" />
              <Endpoint method="POST" path="/patients" description="Create a new patient" />
              <Endpoint method="GET" path="/appointments" description="List appointments" />
              <Endpoint method="POST" path="/appointments" description="Create appointment" />
              <Endpoint method="GET" path="/billing/invoices" description="List invoices" />
              <Endpoint method="GET" path="/compliance/items" description="List compliance items" />
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Coming Soon</h2>
            <p className="text-sm text-muted-foreground">
              Interactive API explorer with OpenAPI/Swagger documentation will be available in a
              future release.
            </p>
          </section>
        </CardContent>
      </Card>
    </div>
  );
}

function Endpoint({
  method,
  path,
  description,
}: {
  method: string;
  path: string;
  description: string;
}) {
  const methodVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    GET: "secondary",
    POST: "default",
    PUT: "outline",
    DELETE: "destructive",
    PATCH: "outline",
  };

  return (
    <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
      <Badge variant={methodVariants[method] ?? "outline"}>{method}</Badge>
      <code className="text-sm font-mono">{path}</code>
      <span className="ml-auto text-sm text-muted-foreground">{description}</span>
    </div>
  );
}
