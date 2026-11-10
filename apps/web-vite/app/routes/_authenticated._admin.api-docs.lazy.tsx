import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  Badge,
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@khanect/ui";
import { Card, CardPanel } from "@khanect/ui";
import { useState, useMemo } from "react";
import { CheckIcon, CopyIcon, SearchIcon, XIcon } from "lucide-react";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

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
    <PageSurface>
      <PageHeader title={"API Documentation"} description={"Reference documentation for the Khanect API"} />

      <Card>
        <CardPanel className="flex flex-col gap-6 py-6">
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
                  <CheckIcon data-icon="inline-end" />
                ) : (
                  <CopyIcon data-icon="inline-end" />
                )}
                Copy
              </Button>
            </div>
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Endpoints</h2>
              <InputGroup className="w-64">
                <InputGroupAddon>
                  <SearchIcon />
                </InputGroupAddon>
                <InputGroupInput
                  placeholder="Search endpoints..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                {search && (
                  <InputGroupAddon align="inline-end">
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                    >
                      <XIcon />
                    </Button>
                  </InputGroupAddon>
                )}
              </InputGroup>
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
        </CardPanel>
      </Card>
    </PageSurface>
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
          <CheckIcon className="text-primary" data-icon="inline-end" />
        ) : (
          <CopyIcon data-icon="inline-end" />
        )}
      </Button>
    </div>
  );
}
