import { Download, FileText } from "@/components/icons/phosphor";
import { Button } from "@/components/ui/button";

interface DocumentItem {
  id: string;
  name: string;
  date: string;
  size: string;
  type: string;
}

interface RecentDocumentsProps {
  documents?: DocumentItem[];
}

const defaultDocs: DocumentItem[] = [
  { id: "1", name: "Blood Test Results.pdf", date: "20 Jan, 2024", size: "1.2 MB", type: "PDF" },
  { id: "2", name: "MRI Scan Report.pdf", date: "15 Dec, 2023", size: "4.5 MB", type: "PDF" },
  { id: "3", name: "Prescription History.docx", date: "10 Nov, 2023", size: "230 KB", type: "DOCX" },
];

export function RecentDocuments({ documents = defaultDocs }: RecentDocumentsProps) {
  return (
    <div className="flex flex-col gap-4 bg-transparent">
      <div className="flex items-center justify-between px-2">
        <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground dark:text-foreground">
          <FileText className="h-5 w-5 text-chart-4" />
          Recent Documents
        </h3>
        <Button
          variant="ghost"
          className="h-8 rounded-full px-4 text-sm font-semibold text-chart-4 transition-colors hover:bg-chart-4/10 hover:text-chart-4"
        >
          View all
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="group flex cursor-pointer items-center justify-between rounded-[24px] border border-transparent bg-card/40 p-4 shadow-sm transition-all duration-300 hover:border-border/50 hover:bg-card/80 hover:shadow-md dark:border-transparent dark:bg-card/20 dark:hover:border-border dark:hover:bg-muted/40"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-[16px] border border-border/50 bg-card/80 text-muted-foreground shadow-sm transition-colors group-hover:text-chart-4 dark:border-border/50 dark:bg-muted dark:text-muted-foreground">
                <FileText className="h-6 w-6" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-semibold text-foreground transition-colors group-hover:text-chart-4 dark:text-foreground">
                  {doc.name}
                </p>
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground dark:text-muted-foreground">
                  <span>{doc.date}</span>
                  <span className="h-1 w-1 rounded-full bg-muted-foreground/60 dark:bg-muted-foreground/60" />
                  <span>{doc.size}</span>
                </div>
              </div>
            </div>

            <Button
              size="icon"
              variant="ghost"
              className="h-10 w-10 rounded-full text-muted-foreground transition-all hover:bg-chart-4/10 hover:text-chart-4 dark:text-muted-foreground"
            >
              <Download className="h-5 w-5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
