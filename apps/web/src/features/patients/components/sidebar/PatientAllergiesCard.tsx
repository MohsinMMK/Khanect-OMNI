import { Pencil, Cookie, Factory } from "lucide-react";

export function PatientAllergiesCard() {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-4 px-1">
         <div className="flex items-center gap-2">
            <h3 className="font-bold text-xl text-foreground">Allergies</h3>
            <span className="text-destructive font-bold text-sm">• 2 alerts</span>
         </div>
         <button className="text-muted-foreground hover:text-foreground">
            <Pencil className="w-4 h-4" />
         </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
         {/* Food Allergy Card */}
         <div className="bg-muted rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-border flex items-center justify-center text-foreground">
                  <Cookie className="w-4 h-4" />
               </div>
               <span className="font-bold text-foreground">Food</span>
            </div>
            <div className="space-y-3">
               <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                  <span>TYPE</span>
                  <span>STATUS</span>
               </div>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold text-foreground">
                  <span>BLUEBERRIES</span>
                  <span className="text-muted-foreground">OK</span>
               </div>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold text-foreground">
                  <span>NUTS</span>
                  <span className="text-destructive">ATTENTION!</span>
               </div>
            </div>
         </div>

         {/* Environment Allergy Card */}
         <div className="bg-card rounded-2xl p-4 flex flex-col gap-3 border border-border">
             <div className="flex items-center gap-2">
               <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                  <Factory className="w-4 h-4" />
               </div>
               <span className="font-bold text-foreground">Enviroment</span>
            </div>
            <div className="space-y-3">
               <div className="grid grid-cols-2 gap-4 text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                  <span>TYPE</span>
                  <span>STATUS</span>
               </div>
               <div className="grid grid-cols-2 gap-4 text-xs font-bold text-foreground">
                  <span>DUST</span>
                  <span className="text-destructive">ATTENTION!</span>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}
