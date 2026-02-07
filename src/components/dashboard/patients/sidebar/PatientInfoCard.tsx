import { Info } from "lucide-react";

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
    <div className="bg-cream-dark rounded-3xl p-6 shadow-sm text-sidebar-foreground relative overflow-hidden">
       {/* Top Bar with ID */}
       <div className="bg-black/5 -mx-6 -mt-6 p-4 px-6 flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
             <span className="font-bold text-foreground tracking-wide">1EG4-TE5-MK72</span>
             <Info className="w-4 h-4 text-foreground/60" />
          </div>
          <span className="font-medium text-foreground">12/12/2027</span>
       </div>

       {/* Info List */}
      <div className="space-y-4">
        
        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-foreground/60 font-medium">Gender:</span>
            <span className="text-sm font-bold text-foreground">{gender}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-foreground/60 font-medium">Date of birth:</span>
            <span className="text-sm font-bold text-foreground">{dob}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-foreground/60 font-medium">Registration date:</span>
            <span className="text-sm font-bold text-foreground">{registrationDate}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-foreground/60 font-medium">Phone number:</span>
            <span className="text-sm font-bold text-foreground">{phone}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-start">
            <span className="text-sm text-foreground/60 font-medium mt-0.5">Address:</span>
            <span className="text-sm font-bold text-foreground leading-tight">{address}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-foreground/60 font-medium">E-mail:</span>
            <span className="text-sm font-bold text-foreground truncate">{email}</span>
        </div>
      </div>
    </div>
  );
}
