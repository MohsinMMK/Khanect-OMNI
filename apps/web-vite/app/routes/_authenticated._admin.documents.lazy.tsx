import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { useQuery } from "@tanstack/react-query";
import { documentsListQueryOptions } from "../lib/server-fns/documents";
import { Alert, AlertDescription } from "@khanect/ui";
import { Badge } from "@khanect/ui";
import { Card, CardContent } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_admin/documents")({
  component: DocumentsPage,
  pendingComponent: ContentSkeleton,
});

function DocumentsPage() {
  const { data } = useQuery({
    ...documentsListQueryOptions,
    enabled: typeof window !== "undefined",
  });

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

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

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

      {data.documents.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="flex flex-col items-center justify-center text-center">
              <h3 className="text-lg font-semibold">No documents</h3>
              <p className="mt-1 text-sm text-muted-foreground">Documents will appear here.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="divide-y">
            {data.documents.map(
              (doc: {
                id: string;
                name: string;
                type: string;
                uploadedBy: string;
                createdAt: string;
                sizeBytes: number;
              }) => (
                <div key={doc.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{doc.name}</p>
                    <p className="text-sm text-muted-foreground">
                      Uploaded by {doc.uploadedBy} on {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{formatFileSize(doc.sizeBytes)}</p>
                    <Badge variant="outline" className="mt-1">
                      {doc.type}
                    </Badge>
                  </div>
                </div>
              ),
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
