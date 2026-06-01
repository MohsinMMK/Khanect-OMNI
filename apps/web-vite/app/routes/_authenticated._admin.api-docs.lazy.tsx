import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { Badge, Button, Input } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";
import { useState, useMemo } from "react";
import { ClipboardText, Check, MagnifyingGlass, X } from "@/components/icons/hugeicons";

export const Route = createLazyFileRoute("/_authenticated/_admin/api-docs")({
  component: APIDocsPage,
  pendingComponent: ContentSkeleton,
});

const ENDPOINTS = [
  { method: "GET", path: "/patients", description: "List all patients" },
  { method: "POST", path: "/patients", description: "Create a new patient" },
  { method: "GET", path: "/appointments", description: "List appointments" },
  { method: "POST", path: "/appointments", description: "Create appointment" },
  { method: "GET", path: "/billing/invoices", description: "List invoices" },
  { method: "GET", path: "/compliance/items", description: "List compliance items" },
  { method: "GET", path: "/staff", description: "List staff members" },
  { method: "POST", path: "/staff", description: "Create staff member" },
  { method: "GET", path: "/billing/payments", description: "List payment ledger" },
  { method: "GET", path: "/inventory", description: "List inventory items" },
  { method: "GET", path: "/referrals", description: "List referrals" },
  { method: "POST", path: "/referrals", description: "Create referral" },
];

function APIDocsPage() {
  const [search, setSearch] = useState("");
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search.trim()) return ENDPOINTS;
    const q = search.toLowerCase();
    return ENDPOINTS.filter(
      (e) =>
        e.path.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.method.toLowerCase().includes(q),
    );
  }, [search]);

  const handleCopy = async (path: string) => {
    try {
      await navigator.clipboard.writeText(path);
      setCopiedPath(path);
    } catch {
      // ignore
    }
  };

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
            <div className="flex items-center gap-2 rounded-2xl bg-muted p-3">
              <code className="text-sm flex-1">Authorization: Bearer {"<your-jwt-token>"}</code>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">Base URL</h2>
            <div className="flex items-center gap-2 rounded-2xl bg-muted p-3">
              <code className="text-sm flex-1">https://api.khanect.com/v1</code>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-xs"
                onClick={() => handleCopy("https://api.khanect.com/v1")}
              >
                {copiedPath === "https://api.khanect.com/v1" ? (
                  <Check data-icon="inline-end" />
                ) : (
                  <ClipboardText data-icon="inline-end" />
                )}
                Copy
              </Button>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Endpoints</h2>
              <div className="relative w-64">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="Search endpoints..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 h-9"
                />
                {search && (
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="absolute right-1 top-1/2 -translate-y-1/2 size-7"
                    onClick={() => setSearch("")}
                  >
                    <X data-icon="inline-end" />
                  </Button>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              {filtered.map((ep) => (
                <Endpoint
                  key={`${ep.method}-${ep.path}`}
                  method={ep.method}
                  path={ep.path}
                  description={ep.description}
                  copied={copiedPath === ep.path}
                  onCopy={() => handleCopy(ep.path)}
                />
              ))}
              {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No endpoints match "{search}".
                </p>
              )}
            </div>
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
  copied,
  onCopy,
}: {
  method: string;
  path: string;
  description: string;
  copied?: boolean;
  onCopy?: () => void;
}) {
  const methodVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    GET: "secondary",
    POST: "default",
    PUT: "outline",
    DELETE: "destructive",
    PATCH: "outline",
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-muted p-3">
      <Badge variant={methodVariants[method] ?? "outline"}>{method}</Badge>
      <code className="text-sm font-mono">{path}</code>
      <span className="ml-auto text-sm text-muted-foreground">{description}</span>
      <Button
        variant="ghost"
        size="icon-xs"
        className="size-7"
        onClick={onCopy}
        aria-label="Copy path"
      >
        {copied ? (
          <Check className="text-success" data-icon="inline-end" />
        ) : (
          <ClipboardText data-icon="inline-end" />
        )}
      </Button>
    </div>
  );
}
