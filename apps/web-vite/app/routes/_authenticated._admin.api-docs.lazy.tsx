import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import {
  Badge,
  Button,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  Field,
  FieldLabel,
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@khanect/ui";
import { useState, useMemo } from "react";
import { CheckIcon, CopyIcon, SearchIcon, SearchXIcon, XIcon } from "lucide-react";
import { DataCard, PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/api-docs")({
  component: APIDocsPage,
  pendingComponent: ContentSkeleton,
});

const BASE_URL = "https://api.khanect.com/v1";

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

const METHOD_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  GET: "secondary",
  POST: "default",
  PUT: "outline",
  DELETE: "destructive",
  PATCH: "outline",
};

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

      {/* Settings-style section: coss Frame (particle p-frame-1) with read-only fields
          (Cal.com example CopyableField). */}
      <Frame>
        <FrameHeader>
          <FrameTitle role="heading" aria-level={2}>
            Authentication
          </FrameTitle>
          <FrameDescription>
            All API requests require authentication via JWT bearer token in the Authorization
            header.
          </FrameDescription>
        </FrameHeader>
        <FramePanel className="flex flex-col gap-4">
          <Field>
            <FieldLabel>Authorization header</FieldLabel>
            <Input className="font-mono" readOnly value={"Authorization: Bearer <your-jwt-token>"} />
          </Field>
          <Field>
            <FieldLabel>Base URL</FieldLabel>
            <InputGroup>
              <InputGroupInput className="font-mono" readOnly value={BASE_URL} />
              <InputGroupAddon align="inline-end">
                <Button variant="ghost" size="xs" onClick={() => handleCopy(BASE_URL)}>
                  {copiedPath === BASE_URL ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  Copy
                </Button>
              </InputGroupAddon>
            </InputGroup>
          </Field>
        </FramePanel>
      </Frame>

      <DataCard
        title={<h2>Endpoints</h2>}
        layout={filtered.length > 0 ? "table" : "panel"}
        action={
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
        }
      >
        {filtered.length > 0 ? (
          <Table variant="card">
            <TableHeader>
              <TableRow>
                <TableHead>Method</TableHead>
                <TableHead>Path</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((ep) => (
                <EndpointRow
                  key={`${ep.method}-${ep.path}`}
                  method={ep.method}
                  path={ep.path}
                  description={ep.description}
                  copied={copiedPath === ep.path}
                  onCopy={() => handleCopy(ep.path)}
                />
              ))}
            </TableBody>
          </Table>
        ) : (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon />
              </EmptyMedia>
              <EmptyDescription>No endpoints match "{search}".</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </DataCard>
    </PageSurface>
  );
}

function EndpointRow({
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
  return (
    <TableRow>
      <TableCell>
        <Badge variant={METHOD_VARIANTS[method] ?? "outline"}>{method}</Badge>
      </TableCell>
      <TableCell>
        <code>{path}</code>
      </TableCell>
      <TableCell className="text-muted-foreground">{description}</TableCell>
      <TableCell className="text-end">
        <Button variant="ghost" size="icon-xs" onClick={onCopy} aria-label="Copy path">
          {copied ? <CheckIcon className="text-primary" /> : <CopyIcon />}
        </Button>
      </TableCell>
    </TableRow>
  );
}
