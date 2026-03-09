import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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
    <div className="flex gap-5 items-start p-2">
      {/* Avatar Section */}
      <div className="relative shrink-0">
        <div
          className="absolute inset-0 blur-2xl rounded-full"
          style={{ backgroundColor: `color-mix(in srgb, var(--chart-series-1) 20%, transparent)` }}
        />
        <Avatar className="relative w-32 h-32 rounded-[28px] border border-border/10 shadow-elevated">
          <AvatarImage src={avatar} className="object-cover" />
          <AvatarFallback className="rounded-[28px] text-3xl font-bold bg-muted text-muted-foreground">
            {name.split(" ").map(n => n[0]).join("")}
          </AvatarFallback>
        </Avatar>
        {/* Decorative Star Sticker */}
        <div className="absolute -top-3 -right-3 w-10 h-10 flex items-center justify-center drop-shadow-md z-10 transition-transform hover:scale-110">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-full h-full"
              style={{ color: 'var(--chart-highlight)', filter: 'drop-shadow(0 0 10px color-mix(in srgb, var(--chart-highlight) 70%, transparent))' }}
              xmlns="http://www.w3.org/2000/svg"
            >
                 <path d="M12 1.5L14.2 8.3L21.3 9.4L16.2 14.5L17.4 21.6L12 18.2L6.6 21.6L7.8 14.5L2.7 9.4L9.8 8.3L12 1.5Z" fill="currentColor" stroke="currentColor" strokeWidth="0.5" strokeLinejoin="round"/>
            </svg>
            <span className="absolute text-foreground font-serif italic text-sm font-bold pb-0.5">a</span>
        </div>
      </div>
      
      {/* Info Section */}
      <div className="flex flex-col pt-3">
        <h1 className="text-4xl font-bold text-foreground dark:text-foreground mb-4 tracking-tight">
          {name.split(" ").map((n, i) => (
             <span key={i} className="block">{n}</span>
          ))}
        </h1>

        <div className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1">
            <span className="text-sm font-bold text-muted-foreground dark:text-muted-foreground whitespace-nowrap">{id}</span>
            <span className="text-sm font-bold text-muted-foreground dark:text-muted-foreground whitespace-nowrap">11H - Follow up - 09:15</span>
            
            <span className="text-[10px] font-bold text-muted-foreground dark:text-muted-foreground uppercase tracking-widest mt-0.5">PATIENT ID</span>
            <span className="text-[10px] font-bold text-muted-foreground dark:text-muted-foreground uppercase tracking-widest mt-0.5">VISIT INFO</span>
        </div>
      </div>
    </div>
  );
}
