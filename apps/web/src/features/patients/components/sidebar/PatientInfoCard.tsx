import { Info } from "@/components/icons/phosphor";

interface PatientInfoCardProps {
  gender?: string;
  dob?: string;
  phone?: string;
  address?: string;
  email?: string;
  registrationDate?: string;
}

export function PatientInfoCard({
  gender = "Male",
  dob = "09/07/1989 (35 y.o)",
  phone = "546-4646-4646",
  address = "7 Jones Dr New York, NY 10034",
  email = "taigo.example@gmail.com",
  registrationDate = "12/11/2006"
}: PatientInfoCardProps) {
  return (
    <div className="bg-card/60 backdrop-blur-2xl rounded-[28px] p-6 shadow-soft border border-border/50 text-sidebar-foreground relative overflow-hidden transition-colors">
       {/* Top Bar with ID */}
       <div className="bg-muted/50 -mx-6 -mt-6 p-4 px-6 flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
             <span className="font-bold text-foreground tracking-wide">1EG4-TE5-MK72</span>
             <Info className="w-4 h-4 text-muted-foreground" />
          </div>
          <span className="font-medium text-foreground">12/12/2027</span>
       </div>

       {/* Info List */}
      <div className="flex flex-col gap-5">

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-muted-foreground font-medium tracking-wide">Gender:</span>
            <span className="text-sm font-semibold text-foreground">{gender}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-muted-foreground font-medium tracking-wide">Date of birth:</span>
            <span className="text-sm font-semibold text-foreground">{dob}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-muted-foreground font-medium tracking-wide">Registration:</span>
            <span className="text-sm font-semibold text-foreground">{registrationDate}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-muted-foreground font-medium tracking-wide">Phone number:</span>
            <span className="text-sm font-semibold text-foreground">{phone}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-start">
            <span className="text-sm text-muted-foreground font-medium tracking-wide mt-0.5">Address:</span>
            <span className="text-sm font-semibold text-foreground leading-tight">{address}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-muted-foreground font-medium tracking-wide">E-mail:</span>
            <span className="text-sm font-semibold text-foreground truncate">{email}</span>
        </div>
      </div>
    </div>
  );
}
