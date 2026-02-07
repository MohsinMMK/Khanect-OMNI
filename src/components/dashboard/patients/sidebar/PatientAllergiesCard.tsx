import { Pencil, Cookie, Factory } from "lucide-react";

export function PatientAllergiesCard() {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 px-1">
         <div className="flex items-center gap-2">
            <h3 className="font-bold text-xl text-foreground">Allergies</h3>
            <span className="text-red-500 font-bold text-sm">• 2 alerts</span>
         </div>
         <button className="text-gray-400 hover:text-gray-600">
            <Pencil className="w-4 h-4" />
         </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
         {/* Food Allergy Card */}
         <div className="bg-[#F6F1D1] rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-[#EAD96D] flex items-center justify-center text-yellow-900">
                  <Cookie className="w-4 h-4" />
               </div>
               <span className="font-bold text-foreground">Food</span>
            </div>
            <div className="space-y-3">
               <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  <span>TYPE</span>
                  <span>STATUS</span>
               </div>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold text-foreground">
                  <span>BLUEBERRIES</span>
                  <span className="text-green-600">OK</span>
               </div>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold text-foreground">
                  <span>NUTS</span>
                  <span className="text-red-500">ATTENTION!</span>
               </div>
            </div>
         </div>

         {/* Environment Allergy Card */}
         <div className="bg-[#EBEBEB] rounded-2xl p-4 flex flex-col gap-3">
             <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-[#E2AEB3] flex items-center justify-center text-pink-900">
                  <Factory className="w-4 h-4" />
               </div>
               <span className="font-bold text-foreground">Enviroment</span>
            </div>
            <div className="space-y-3">
               <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold text-gray-500 tracking-wider">
                  <span>TYPE</span>
                  <span>STATUS</span>
               </div>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold text-foreground">
                  <span>DUST</span>
                  <span className="text-red-500">ATTENTION!</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
