import { ArrowRight } from "@/components/icons/hugeicons";
import { cn } from "@khanect/ui";

interface PersonaCardProps {
  name: string;
  description: string;
  Icon: React.ElementType;
  className?: string;
  accentColor?: string;
  accentGlow?: string;
}

export function PersonaCard({
  name,
  description,
  Icon,
  className,
  accentColor,
  accentGlow,
}: PersonaCardProps) {
  const accent = accentColor ?? "oklch(0.68 0.16 165)";
  const glow = accentGlow ?? "oklch(0.55 0.18 165 / 18%)";

  return (
    <div
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-xl transition-all duration-300",
        className,
      )}
      style={
        {
          background: "var(--land-surface, var(--card))",
          borderTopWidth: "1px",
          borderRightWidth: "1px",
          borderBottomWidth: "1px",
          borderLeftWidth: "3px",
          borderStyle: "solid",
          borderTopColor: "var(--land-border, var(--border))",
          borderRightColor: "var(--land-border, var(--border))",
          borderBottomColor: "var(--land-border, var(--border))",
          borderLeftColor: accent,
          "--card-accent": accent,
          "--card-glow": glow,
        } as React.CSSProperties
      }
    >
      {/* Background icon */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <Icon
          className="size-40 transform-gpu transition-all duration-500 ease-in-out group-hover:scale-110"
          weight="duotone"
          style={{ color: accent, opacity: 0.07 }}
        />
      </div>

      {/* Accent glow bloom */}
      <div
        className="absolute -top-16 left-1/2 -translate-x-1/2 size-48 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: glow }}
      />

      {/* Hover glow ring — box-shadow overlay */}
      <div
        className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ boxShadow: `0 0 0 1px var(--card-accent), 0 8px 32px var(--card-glow)` }}
      />

      <div className="p-5 relative z-10 flex-1 flex flex-col">
        <div className="pointer-events-none z-10 flex transform-gpu flex-col gap-2 flex-1 justify-center pb-4">
          <div
            className="flex size-11 origin-left transform-gpu items-center justify-center rounded-xl transition-all duration-300 ease-in-out group-hover:scale-75"
            style={{
              background: `color-mix(in srgb, ${accent} 15%, transparent)`,
              color: accent,
            }}
          >
            <Icon className="size-5" weight="duotone" />
          </div>
          <h3
            className="text-lg font-semibold"
            style={{ color: "var(--land-text, var(--foreground))" }}
          >
            {name}
          </h3>
          <p
            className="max-w-lg text-sm leading-relaxed"
            style={{ color: "var(--land-muted, var(--muted-foreground))" }}
          >
            {description}
          </p>
        </div>
      </div>

      {/* Sliding CTA — desktop hover */}
      <div className="pointer-events-none absolute bottom-0 hidden w-full translate-y-full transform-gpu flex-row items-center px-5 py-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
        <span
          className="inline-flex items-center gap-1.5 text-sm font-medium"
          style={{ color: accent }}
        >
          Learn more
          <ArrowRight className="size-4" />
        </span>
      </div>

      {/* Always-visible CTA — mobile */}
      <div className="p-5 pt-0 lg:hidden">
        <span
          className="inline-flex items-center gap-1.5 text-sm font-medium"
          style={{ color: accent }}
        >
          Learn more
          <ArrowRight className="size-4" />
        </span>
      </div>
    </div>
  );
}
