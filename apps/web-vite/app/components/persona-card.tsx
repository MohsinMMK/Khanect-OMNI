import { ArrowRight } from "@phosphor-icons/react";
import { cn } from "@khanect/ui";

interface PersonaCardProps {
  name: string;
  description: string;
  Icon: React.ElementType;
  className?: string;
}

export function PersonaCard({ name, description, Icon, className }: PersonaCardProps) {
  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-xl",
        "bg-background [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)]",
        "dark:bg-background transform-gpu dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] dark:[border:1px_solid_rgba(255,255,255,.1)]",
        className
      )}
    >
      {/* Background icon */}
      <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
        <Icon className="size-32 transform-gpu transition-all duration-300 ease-in-out group-hover:scale-110 group-hover:opacity-10" weight="duotone" />
      </div>

      <div className="p-4 relative z-10 flex-1 flex flex-col">
        <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-1 flex-1 justify-center pb-4">
          <div className="flex size-12 origin-left transform-gpu items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 ease-in-out group-hover:scale-75">
            <Icon className="size-6" weight="duotone" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-700 dark:text-neutral-300">
            {name}
          </h3>
          <p className="max-w-lg text-neutral-400">{description}</p>
        </div>
      </div>

      {/* SLIDING BUTTON - hidden by default, slides up on hover (desktop) */}
      <div
        className={cn(
          "pointer-events-none absolute bottom-0 hidden w-full translate-y-full transform-gpu flex-row items-center px-4 py-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex"
        )}
      >
        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          Learn more
          <ArrowRight className="size-4" />
        </span>
      </div>

      {/* Mobile version always visible */}
      <div className="p-4 pt-0 lg:hidden">
        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
          Learn more
          <ArrowRight className="size-4" />
        </span>
      </div>

      {/* Hover overlay */}
      <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-black/3 group-hover:dark:bg-neutral-800/10" />
    </div>
  );
}
