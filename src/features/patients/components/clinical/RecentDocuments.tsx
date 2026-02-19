
import { FileText, Download } from "lucide-react";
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
    <div className="bg-transparent space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-bold text-foreground">Recent Documents</h3>
        <Button variant="ghost" className="text-sm text-pink-500 hover:text-pink-600 hover:bg-transparent p-0 font-medium">
          View all
        </Button>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between p-4 rounded-2xl bg-transparent hover:bg-black/5 transition-colors group cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-white flex items-center justify-center text-foreground/60 group-hover:text-foreground transition-colors shadow-sm">
                <FileText className="h-6 w-6" />
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-bold text-foreground text-sm">{doc.name}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{doc.date}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-400"></span>
                  <span>{doc.size}</span>
                </div>
              </div>
            </div>
            
            <Button size="icon" variant="ghost" className="h-10 w-10 text-muted-foreground hover:text-foreground hover:bg-accent rounded-full transition-all">
              <Download className="h-5 w-5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
