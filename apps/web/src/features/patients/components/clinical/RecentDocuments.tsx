import { FileText, Download } from "@/components/icons/phosphor";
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
      <div className="flex justify-between items-center px-2">
        <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight flex items-center gap-2">
           <FileText className="w-5 h-5 text-purple-500" />
           Recent Documents
        </h3>
        <Button variant="ghost" className="text-sm text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-500/10 rounded-full px-4 h-8 font-semibold transition-colors">
          View all
        </Button>
      </div>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between p-4 rounded-[24px] bg-white/40 dark:bg-zinc-900/20 hover:bg-white/80 dark:hover:bg-zinc-800/40 border border-transparent hover:border-zinc-200/50 dark:hover:border-white/5 transition-all duration-300 group cursor-pointer shadow-sm hover:shadow-md">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-[16px] bg-white/80 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 dark:text-zinc-500 group-hover:text-purple-500 transition-colors shadow-sm dark:shadow-none border border-zinc-200/50 dark:border-zinc-700/50">
                <FileText className="h-6 w-6 group-hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)] transition-all" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">{doc.name}</p>
                <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span>{doc.date}</span>
                  <span className="w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-600"></span>
                  <span>{doc.size}</span>
                </div>
              </div>
            </div>
            
            <Button size="icon" variant="ghost" className="h-10 w-10 text-zinc-400 dark:text-zinc-500 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-500/10 rounded-full transition-all">
              <Download className="h-5 w-5" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
