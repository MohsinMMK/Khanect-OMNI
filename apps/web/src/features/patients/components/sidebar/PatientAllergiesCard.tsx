import { Pencil, Cookie, Factory } from "@/components/icons/phosphor";

export function PatientAllergiesCard() {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-5 px-2">
         <div className="flex items-center gap-3">
            <h3 className="font-semibold text-xl text-zinc-900 dark:text-zinc-100 tracking-tight">Allergies</h3>
            <div className="flex items-center gap-1.5 bg-red-500/10 px-2.5 py-1 rounded-full border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]">
               <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-pulse" />
               <span className="text-red-500 font-semibold text-xs tracking-wide">2 alerts</span>
            </div>
         </div>
         <button className="text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full">
            <Pencil className="w-4 h-4" />
         </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
         {/* Food Allergy Card */}
         <div className="bg-white/60 dark:bg-zinc-900/40 backdrop-blur-xl rounded-[24px] p-5 flex flex-col gap-4 shadow-xl shadow-black/5 dark:shadow-black/20 border border-zinc-200/50 dark:border-white/5 transition-transform hover:-translate-y-1 duration-300">
            <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-zinc-700 dark:text-zinc-300 shadow-sm">
                  <Cookie className="w-4 h-4" />
               </div>
               <span className="font-semibold text-zinc-900 dark:text-zinc-100">Food</span>
            </div>
            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold text-zinc-500 tracking-widest border-b border-zinc-200/50 dark:border-zinc-800/50 pb-2">
                  <span>TYPE</span>
                  <span>STATUS</span>
               </div>
               <div className="space-y-3">
                 <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    <span>BLUEBERRIES</span>
                    <span className="text-zinc-400">OK</span>
                 </div>
                 <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    <span>NUTS</span>
                    <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">ATTENTION!</span>
                 </div>
               </div>
            </div>
         </div>

         {/* Environment Allergy Card */}
         <div className="bg-white/40 dark:bg-zinc-900/20 backdrop-blur-md rounded-[24px] p-5 flex flex-col gap-4 border border-zinc-200/50 dark:border-white/5 transition-transform hover:-translate-y-1 duration-300">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800/50 border border-transparent flex items-center justify-center text-zinc-500">
                  <Factory className="w-4 h-4" />
               </div>
               <span className="font-semibold text-zinc-900 dark:text-zinc-100">Enviroment</span>
            </div>
            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold text-zinc-500 tracking-widest border-b border-zinc-200/50 dark:border-zinc-800/50 pb-2">
                  <span>TYPE</span>
                  <span>STATUS</span>
               </div>
               <div className="space-y-3">
                 <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    <span>DUST</span>
                    <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.4)]">ATTENTION!</span>
                 </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
