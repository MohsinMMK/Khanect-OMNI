import Image from "next/image";
import { FileText, MoreVertical } from "@/components/icons/phosphor";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface RecentFileItem {
  id: string;
  type: string;
  typeColor: string;
  date: string;
  title: string;
  description: string;
  imageUrl: string;
}

interface RecentFilesProps {
  files?: RecentFileItem[];
}

// Placeholder images for demo purposes - these should be replaced with actual medical imaging in production
const defaultFiles: RecentFileItem[] = [
  {
    id: "1",
    type: "X-Ray",
    typeColor: "bg-primary/10 text-primary border-primary/20",
    date: "12/03/2023",
    title: "Hands X-Ray_Wilkinson T.",
    description: "Diagnose: No broken bones found during examination.",
    // Placeholder image - demo only
    imageUrl: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: "2",
    type: "Ultrasound",
    typeColor: "bg-success/10 text-success border-success/20",
    date: "12/03/2023",
    title: "Abdominal Ultrasound",
    description: "Observation of internal organs structure.",
    // Placeholder image - demo only
    imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=600&auto=format&fit=crop",
  },
];

export function RecentFiles({ files = defaultFiles }: RecentFilesProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between px-2">
        <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground dark:text-foreground">
          <FileText className="h-5 w-5 text-primary" />
          Recent Files
        </h3>
        <div className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
          {files.length}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {files.map((file) => (
          <div
            key={file.id}
            className="group flex flex-col gap-4 rounded-[24px] border border-border/50 bg-card/60 p-5 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated dark:border-border/50 dark:bg-card/40"
          >
            <div className="flex items-center justify-between">
              <Badge
                className={cn(
                  "rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-widest transition-colors",
                  file.typeColor,
                )}
              >
                {file.type}
              </Badge>
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-muted-foreground dark:text-muted-foreground">{file.date}</span>
                <button
                  type="button"
                  className="rounded-full bg-muted p-1.5 text-muted-foreground transition-colors hover:text-foreground dark:bg-muted dark:hover:text-foreground"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-foreground transition-colors group-hover:text-primary dark:text-foreground">
                {file.title}
              </h4>
              <p className="mt-1.5 line-clamp-2 text-xs font-medium leading-relaxed text-muted-foreground dark:text-muted-foreground">
                {file.description}
              </p>
            </div>

            <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-border/50 bg-muted dark:border-border/50 dark:bg-muted">
              <Image
                src={file.imageUrl}
                alt={file.title}
                fill
                className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-110 group-hover:opacity-100"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
