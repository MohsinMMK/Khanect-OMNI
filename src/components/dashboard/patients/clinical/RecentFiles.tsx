import { MoreVertical } from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface RecentFileItem {
  id: string;
  type: string; // e.g., "X-Ray", "Ultra sound diagnostic"
  typeColor: string; // e.g., "bg-pink-200 text-pink-700", "bg-yellow-200 text-yellow-700"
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
    typeColor: "bg-[#F5B8DB] text-pink-900", // Pinkish
    date: "12/03/2023",
    title: "Hands X-Ray_Wilkinson T.",
    description: "Diagnose: No broken bones found during examination.",
    imageUrl: "https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=600&auto=format&fit=crop", // Hand X-ray placeholder
  },
  {
    id: "2",
    type: "Ultra sound diagnostic",
    typeColor: "bg-[#F5D867] text-yellow-900", // Yellowish
    date: "12/03/2023",
    title: "Abdominal Ultrasound",
    description: "Observation of internal organs structure.",
    imageUrl: "https://plus.unsplash.com/premium_photo-1673981136224-1191eb44d8b6?q=80&w=600&auto=format&fit=crop", // Ultrasound placeholder
  }
];

export function RecentFiles({ files = defaultFiles }: RecentFilesProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-foreground">Recent files added:</h3>
        <div className="bg-black text-white text-xs font-bold px-2 py-0.5 rounded-md">
           {files.length}
        </div>
      </div>

      <div className="space-y-4">
        {files.map((file) => (
          <div key={file.id} className="bg-cream-dark p-4 rounded-2xl space-y-3">
             {/* Header: Tag + Date + Menu */}
             <div className="flex items-center justify-between">
                <Badge className={cn("hover:bg-opacity-80 border-0 rounded-lg px-3 py-1 text-[10px] font-bold uppercase tracking-wide", file.typeColor)}>
                   {file.type}
                </Badge>
                <div className="flex items-center gap-2">
                   <span className="text-[10px] font-bold text-muted-foreground">{file.date}</span>
                   <button className="text-muted-foreground hover:text-foreground">
                      <MoreVertical className="w-4 h-4" />
                   </button>
                </div>
             </div>

             {/* Content */}
             <div>
                <h4 className="font-bold text-foreground text-sm">{file.title}</h4>
                <p className="text-xs text-muted-foreground mt-1 max-w-[90%] leading-relaxed">
                   {file.description}
                </p>
             </div>

             {/* Preview Image */}
             <div className="relative w-full h-32 rounded-xl overflow-hidden bg-black">
                <Image 
                   src={file.imageUrl} 
                   alt={file.title}
                   fill
                   className="object-cover opacity-80 hover:opacity-100 transition-opacity"
                />
             </div>
          </div>
        ))}
      </div>
    </div>
  );
}
