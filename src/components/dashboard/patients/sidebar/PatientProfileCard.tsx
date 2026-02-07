import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles } from "lucide-react";

interface PatientProfileCardProps {
  name?: string;
  id?: string;
  avatar?: string;
}

export function PatientProfileCard({ 
  name = "Taigo Wilkinson", 
  id = "57685-LK", 
  avatar 
}: PatientProfileCardProps) {
  return (
    <div className="flex gap-5 items-start">
      {/* Avatar Section */}
      <div className="relative shrink-0">
        <Avatar className="w-32 h-32 rounded-[2rem] border-0">
          <AvatarImage src={avatar} className="object-cover" />
          <AvatarFallback className="rounded-[2rem] text-3xl font-bold bg-gray-200 text-gray-500">
            {name.split(" ").map(n => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        {/* Decorative Star Sticker */}
        <div className="absolute -top-3 -right-3 w-10 h-10 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full drop-shadow-sm" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 0L13.5 8.5L22 10L13.5 11.5L12 20L10.5 11.5L2 10L10.5 8.5L12 0Z" fill="#F5B8DB" /> 
                {/* Note: Simple 4-point star might not match the multi-point one perfectly, let's try a polygon for a burst effect closer to the image */}
                 <path d="M12 1.5L14.2 8.3L21.3 9.4L16.2 14.5L17.4 21.6L12 18.2L6.6 21.6L7.8 14.5L2.7 9.4L9.8 8.3L12 1.5Z" fill="#F5B8DB" stroke="#F5B8DB" strokeWidth="1" strokeLinejoin="round"/>
            </svg>
            <span className="absolute text-foreground font-serif italic text-sm font-bold pb-0.5">a</span>
        </div>
      </div>
      
      {/* Info Section */}
      <div className="flex flex-col pt-1">
        <h1 className="text-4xl font-bold text-foreground mb-4">
          {name.split(" ").map((n, i) => (
             <span key={i} className="block">{n}</span>
          ))}
        </h1>

        <div className="grid grid-cols-[auto_auto] gap-x-6 gap-y-0.5">
            <span className="text-sm font-bold text-foreground/80 whitespace-nowrap">{id}</span>
            <span className="text-sm font-bold text-foreground/80 whitespace-nowrap">11H - Follow up - 09:15</span>
            
            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">PATIENT ID</span>
            <span className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-wider">VISIT INFO</span>
        </div>
      </div>
    </div>
  );
}
