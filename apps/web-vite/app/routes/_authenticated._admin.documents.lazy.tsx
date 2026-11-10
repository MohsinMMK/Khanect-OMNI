import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { documentsListQueryOptions } from "../lib/server-fns/documents";
import { Alert, AlertDescription, Badge, Button, Card, CardPanel, toastManager } from "@khanect/ui";
import { InputGroup, InputGroupAddon, InputGroupInput, Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@khanect/ui";
import { exportToCsv } from "../lib/csv-export";
import { DownloadIcon, FileTextIcon, FolderOpenIcon, SearchIcon, XIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader, PageSurface } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_admin/documents")({
  component: DocumentsPage,
  pendingComponent: ContentSkeleton,
});

type SortKey = "name" | "date" | "size";
type SortDir = "asc" | "desc";
type SortValue = `${SortKey}-${SortDir}`;

const SORT_ITEMS: ReadonlyArray<{ label: string; value: SortValue }> = [
  { label: "Newest first", value: "date-desc" },
  { label: "Oldest first", value: "date-asc" },
  { label: "Name A–Z", value: "name-asc" },
  { label: "Name Z–A", value: "name-desc" },
  { label: "Largest first", value: "size-desc" },
  { label: "Smallest first", value: "size-asc" },
];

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
  const typeItems = useMemo(() => {
    const types = new Set(documents.map((d) => d.type).filter(Boolean));
    return ["all", ...Array.from(types).sort()].map((t) => ({
      label: t === "all" ? "All types" : t,
      value: t,
    }));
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
    toastManager.add({ type: "success", title: `Exported ${filteredDocs.length} documents` });
  };

  // Handle loading state
  if (!data) {
    return (
      <PageSurface>
        <PageHeader title={"Documents"} description={"Manage patient and staff documents"} />
        <Card>
          <CardPanel className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">Loading...</h3>
            </div>
          </CardPanel>
        </Card>
      </PageSurface>
    );
  }

  return (
    <PageSurface>
      <PageHeader title={"Documents"} description={"Manage patient and staff documents"} />

      {data.warning && (
        <Alert>
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <InputGroup className="flex-1">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <InputGroupAddon align="inline-end">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <XIcon />
              </Button>
            </InputGroupAddon>
          )}
        </InputGroup>

        <div className="flex items-center gap-2">
          <Select
            items={typeItems}
            value={typeFilter}
            onValueChange={(value) => setTypeFilter(value ?? "all")}
          >
            <SelectTrigger aria-label="Filter by type" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {typeItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          <Select
            items={SORT_ITEMS}
            value={`${sortKey}-${sortDir}` as SortValue}
            onValueChange={(value) => {
              if (!value) return;
              const [key, dir] = value.split("-") as [SortKey, SortDir];
              setSortKey(key);
              setSortDir(dir);
            }}
          >
            <SelectTrigger aria-label="Sort documents" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectPopup>
              {SORT_ITEMS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectPopup>
          </Select>

          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExport}>
            <DownloadIcon data-icon="inline-start" />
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
          <CardPanel className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FolderOpenIcon className="size-8 text-muted-foreground" />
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
          </CardPanel>
        </Card>
      ) : (
        <Card>
          <div className="divide-y">
            {filteredDocs.map((doc) => (
              <div key={doc.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex size-9 items-center justify-center rounded-2xl bg-muted shrink-0">
                    <FileTextIcon className="size-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate text-muted-foreground">{doc.name}</p>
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
    </PageSurface>
  );
}
