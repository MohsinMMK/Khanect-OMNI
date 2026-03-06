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
    <div className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-2xl rounded-[28px] p-6 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 text-sidebar-foreground relative overflow-hidden transition-colors">
       {/* Top Bar with ID */}
       <div className="bg-zinc-100/50 dark:bg-white/5 -mx-6 -mt-6 p-4 px-6 flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
             <span className="font-bold text-zinc-900 dark:text-zinc-100 tracking-wide">1EG4-TE5-MK72</span>
             <Info className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
          </div>
          <span className="font-medium text-zinc-900 dark:text-zinc-100">12/12/2027</span>
       </div>

       {/* Info List */}
      <div className="space-y-5">
        
        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">Gender:</span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{gender}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">Date of birth:</span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{dob}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">Registration:</span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{registrationDate}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">Phone number:</span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{phone}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-start">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium tracking-wide mt-0.5">Address:</span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-tight">{address}</span>
        </div>

        <div className="grid grid-cols-[120px_1fr] items-center">
            <span className="text-sm text-zinc-500 dark:text-zinc-400 font-medium tracking-wide">E-mail:</span>
            <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">{email}</span>
        </div>
      </div>
    </div>
  );
}
