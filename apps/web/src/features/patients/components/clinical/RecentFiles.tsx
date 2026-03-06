import { MoreVertical, FileText } from "@/components/icons/phosphor";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface RecentFileItem {
  id: string;
  type: string; // e.g., "X-Ray", "Ultra sound diagnostic"
  typeColor: string;
  date: string;
  title: string;
  description: string;
  imageUrl: string;
}

interface RecentFilesProps {
  files?: RecentFileItem[];
}

const defaultFiles: RecentFileItem[] = [
  {
    id: "1",
    type: "X-Ray",
    typeColor: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    date: "12/03/2023",
    title: "Hands X-Ray_Wilkinson T.",
    description: "Diagnose: No broken bones found during examination.",
    imageUrl: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=600&auto=format&fit=crop", // Hand X-ray placeholder
  },
  {
    id: "2",
    type: "Ultrasound",
    typeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    date: "12/03/2023",
    title: "Abdominal Ultrasound",
    description: "Observation of internal organs structure.",
    imageUrl: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=600&auto=format&fit=crop", // Ultrasound placeholder
  }
];

export function RecentFiles({ files = defaultFiles }: RecentFilesProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-2">
        <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight flex items-center gap-2">
           <FileText className="w-5 h-5 text-blue-500" />
           Recent files
        </h3>
        <div className="bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-bold px-3 py-1 rounded-full border border-blue-500/20 dark:border-blue-500/30">
           {files.length}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {files.map((file) => (
          <div key={file.id} className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl p-5 rounded-[24px] space-y-4 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 group">
             {/* Header: Tag + Date + Menu */}
             <div className="flex items-center justify-between">
                <Badge className={cn("border px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full transition-colors", file.typeColor)}>
                   {file.type}
                </Badge>
                <div className="flex items-center gap-3">
                   <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{file.date}</span>
                   <button type="button" className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors bg-zinc-100 dark:bg-zinc-800 p-1.5 rounded-full">
                      <MoreVertical className="w-4 h-4" />
                   </button>
                </div>
             </div>

             {/* Content */}
             <div>
                <h4 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{file.title}</h4>
                <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed line-clamp-2">
                   {file.description}
                </p>
             </div>

             {/* Preview Image */}
             <div className="relative w-full h-32 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 border border-zinc-200/50 dark:border-zinc-700/50">
                <Image 
                   src={file.imageUrl} 
                   alt={file.title}
                   fill
                   className="object-cover transition-transform duration-700 group-hover:scale-110 opacity-90 group-hover:opacity-100"
                />
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
