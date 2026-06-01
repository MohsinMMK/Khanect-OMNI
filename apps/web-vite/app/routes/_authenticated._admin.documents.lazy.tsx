import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { documentsListQueryOptions } from "../lib/server-fns/documents";
import { Alert, AlertDescription, Badge, Button, Card, CardContent } from "@khanect/ui";
import { Input } from "@khanect/ui";
import { exportToCsv } from "../lib/csv-export";
import { FileText, MagnifyingGlass, Download, FolderOpen, X } from "@/components/icons/hugeicons";
import { toast } from "sonner";
import { useMemo, useState } from "react";

export const Route = createLazyFileRoute("/_authenticated/_admin/documents")({
  component: DocumentsPage,
  pendingComponent: ContentSkeleton,
});

type SortKey = "name" | "date" | "size";
type SortDir = "asc" | "desc";

function formatFileSize(bytes: number) {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function DocumentsPage() {
  const { data } = useQuery({
    ...documentsListQueryOptions,
    enabled: typeof window !== "undefined",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const documents = data?.documents ?? [];

  // Derive unique document types for filter
  const typeOptions = useMemo(() => {
    const types = new Set(documents.map((d) => d.type).filter(Boolean));
    return ["all", ...Array.from(types).sort()];
  }, [documents]);

  const filteredDocs = useMemo(() => {
    let result = documents.filter((doc) => {
      const matchesSearch =
        searchQuery === "" ||
        doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.uploadedBy.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === "all" || doc.type === typeFilter;
      return matchesSearch && matchesType;
    });

    result = [...result].sort((a, b) => {
      const dir = sortDir === "asc" ? 1 : -1;
      switch (sortKey) {
        case "name":
          return dir * a.name.localeCompare(b.name);
        case "size":
          return dir * (a.sizeBytes - b.sizeBytes);
        case "date":
        default:
          return dir * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      }
    });

    return result;
  }, [documents, searchQuery, typeFilter, sortKey, sortDir]);

  const handleExport = () => {
    exportToCsv(
      `documents-${new Date().toISOString().split("T")[0]}.csv`,
      filteredDocs.map((d) => ({
        id: d.id,
        name: d.name,
        type: d.type,
        uploadedBy: d.uploadedBy,
        createdAt: new Date(d.createdAt).toLocaleDateString("en-IN"),
        size: formatFileSize(d.sizeBytes),
      })),
      [
        { key: "id", label: "ID" },
        { key: "name", label: "Name" },
        { key: "type", label: "Type" },
        { key: "uploadedBy", label: "Uploaded By" },
        { key: "createdAt", label: "Date" },
        { key: "size", label: "Size" },
      ],
    );
    toast.success(`Exported ${filteredDocs.length} documents`);
  };

  // Handle loading state
  if (!data) {
    return (
      <div className="flex flex-col gap-6 p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
          <p className="text-muted-foreground mt-1">Manage patient and staff documents</p>
        </div>
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">Loading...</h3>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Documents</h1>
        <p className="text-muted-foreground mt-1">Manage patient and staff documents</p>
      </div>

      {data.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="relative flex-1">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-9"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="icon-xs"
              className="absolute right-1 top-1/2 -translate-y-1/2 size-7"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              <X data-icon="inline-end" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-10 rounded-3xl border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
          >
            {typeOptions.map((t) => (
              <option key={t} value={t}>
                {t === "all" ? "All types" : t}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort documents"
            value={`${sortKey}-${sortDir}`}
            onChange={(e) => {
              const [key, dir] = e.target.value.split("-") as [SortKey, SortDir];
              setSortKey(key);
              setSortDir(dir);
            }}
            className="h-10 rounded-3xl border border-input bg-background px-3 text-sm outline-none transition focus:border-ring focus:ring-2 focus:ring-ring/20"
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
            <option value="size-desc">Largest first</option>
            <option value="size-asc">Smallest first</option>
          </select>

          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport}>
            <Download data-icon="inline-start" />
            Export
          </Button>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-muted-foreground">
        Showing {filteredDocs.length} of {documents.length} documents
      </p>

      {filteredDocs.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FolderOpen className="size-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">No documents found</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {documents.length === 0
                  ? "Documents will appear here when uploaded."
                  : "No documents match your search or filter."}
              </p>
              {(searchQuery || typeFilter !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery("");
                    setTypeFilter("all");
                  }}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="divide-y">
            {filteredDocs.map((doc) => (
              <div key={doc.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-9 items-center justify-center rounded-2xl bg-muted shrink-0">
                    <FileText className="size-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{doc.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Uploaded by {doc.uploadedBy} on {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <Badge variant="outline" className="hidden sm:inline-flex">
                    {doc.type}
                  </Badge>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {formatFileSize(doc.sizeBytes)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
