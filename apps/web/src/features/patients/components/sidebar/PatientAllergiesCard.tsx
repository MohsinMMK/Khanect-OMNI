import { Cookie, Factory, Pencil } from "@/components/icons/phosphor";

export function PatientAllergiesCard() {
  return (
    <div className="w-full">
      <div className="mb-5 flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-semibold tracking-tight text-foreground dark:text-foreground">Allergies</h3>
          <div className="flex items-center gap-1.5 rounded-full border border-destructive/20 bg-destructive/10 px-2.5 py-1">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-destructive" />
            <span className="text-xs font-semibold tracking-wide text-destructive">2 alerts</span>
          </div>
        </div>
        <button className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground dark:hover:bg-muted dark:hover:text-foreground">
          <Pencil className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-4 rounded-[24px] border border-border/50 bg-card/60 p-5 shadow-soft backdrop-blur-xl transition-transform duration-300 hover:-translate-y-1 dark:border-border/50 dark:bg-card/40">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm dark:border-border dark:bg-muted dark:text-muted-foreground">
              <Cookie className="h-4 w-4" />
            </div>
            <span className="font-semibold text-foreground dark:text-foreground">Food</span>
          </div>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 border-b border-border/50 pb-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:border-border/50">
              <span>TYPE</span>
              <span>STATUS</span>
            </div>
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-foreground dark:text-foreground">
                <span>BLUEBERRIES</span>
                <span className="text-muted-foreground">OK</span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-foreground dark:text-foreground">
                <span>NUTS</span>
                <span className="text-destructive">ATTENTION!</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-[24px] border border-border/50 bg-card/40 p-5 backdrop-blur-md transition-transform duration-300 hover:-translate-y-1 dark:border-border/50 dark:bg-card/20">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-transparent bg-muted text-muted-foreground dark:bg-muted/50">
              <Factory className="h-4 w-4" />
            </div>
            <span className="font-semibold text-foreground dark:text-foreground">Enviroment</span>
          </div>
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4 border-b border-border/50 pb-2 text-[10px] font-bold tracking-widest text-muted-foreground uppercase dark:border-border/50">
              <span>TYPE</span>
              <span>STATUS</span>
            </div>
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-foreground dark:text-foreground">
                <span>DUST</span>
                <span className="text-destructive">ATTENTION!</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
