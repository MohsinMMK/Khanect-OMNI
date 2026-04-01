import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/_authenticated/_admin/api-docs")({
  component: APIDocsPage,
});

function APIDocsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">API Documentation</h1>
        <p className="text-muted-foreground mt-1">Reference documentation for the Khanect API</p>
      </div>

      <div className="rounded-xl border bg-card p-8 shadow-sm">
        <div className="space-y-6">
          <section>
            <h2 className="text-lg font-semibold mb-3">Authentication</h2>
            <p className="text-sm text-muted-foreground mb-3">
              All API requests require authentication via JWT bearer token in the Authorization
              header.
            </p>
            <code className="block bg-muted rounded-lg p-3 text-sm">
              Authorization: Bearer {"<your-jwt-token>"}
            </code>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-3">Base URL</h2>
            <code className="block bg-muted rounded-lg p-3 text-sm">
              https://api.khanect.com/v1
            </code>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-3">Endpoints</h2>
            <div className="space-y-3">
              <Endpoint method="GET" path="/patients" description="List all patients" />
              <Endpoint method="POST" path="/patients" description="Create a new patient" />
              <Endpoint method="GET" path="/appointments" description="List appointments" />
              <Endpoint method="POST" path="/appointments" description="Create appointment" />
              <Endpoint method="GET" path="/billing/invoices" description="List invoices" />
              <Endpoint method="GET" path="/compliance/items" description="List compliance items" />
            </div>
          </section>

          <section>
            <h2 className="text-lg font-semibold mb-3">Coming Soon</h2>
            <p className="text-sm text-muted-foreground">
              Interactive API explorer with OpenAPI/Swagger documentation will be available in a
              future release.
            </p>
          </section>
        </div>
      </div>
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
  const methodColors: Record<string, string> = {
    GET: "bg-blue-100 text-blue-800",
    POST: "bg-green-100 text-green-800",
    PUT: "bg-yellow-100 text-yellow-800",
    DELETE: "bg-red-100 text-red-800",
    PATCH: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
      <span
        className={`px-2 py-0.5 rounded text-xs font-medium ${methodColors[method] ?? "bg-gray-100"}`}
      >
        {method}
      </span>
      <code className="text-sm font-mono">{path}</code>
      <span className="text-sm text-muted-foreground ml-auto">{description}</span>
    </div>
  );
}
