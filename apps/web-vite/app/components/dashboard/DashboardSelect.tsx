/**
 * Dashboard-local compact Select composition (base-luma / @khanect/ui).
 *
 * - Official anatomy: Select > SelectTrigger size="sm" > SelectValue;
 *   SelectContent > SelectGroup > SelectItem
 * - Passes `items` so closed SelectValue shows the matching option label
 *   (not raw value / placeholder drift)
 * - Content-width trigger (stock w-fit + max-w-full); no fixed 8.5rem/9.5rem
 * - Does not restyle packages/ui Select globally
 */
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn,
} from "@khanect/ui";

export type DashboardSelectOption<T extends string = string> = {
  value: T;
  label: string;
};

export type DashboardSelectProps<T extends string> = {
  value: T;
  onValueChange: (value: T) => void;
  options: ReadonlyArray<DashboardSelectOption<T>>;
  /** Accessible name (no visible Field label in inset toolbars). */
  "aria-label": string;
  className?: string;
  triggerClassName?: string;
  contentClassName?: string;
  id?: string;
};

export function DashboardSelect<T extends string>({
  value,
  onValueChange,
  options,
  "aria-label": ariaLabel,
  className,
  triggerClassName,
  contentClassName,
  id,
}: DashboardSelectProps<T>) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next == null) return;
        onValueChange(next as T);
      }}
      // Critical for Base UI: closed SelectValue resolves label from items.
      items={options}
    >
      <SelectTrigger
        id={id}
        size="sm"
        aria-label={ariaLabel}
        className={cn(
          // Stock sm = h-8 (32px). w-fit is built into SelectTrigger.
          // Cap to toolbar; avoid oversized fixed rem widths.
          "max-w-full min-w-0",
          triggerClassName,
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        // Filters sit in a dense toolbar — drop item-aligned overlap so the
        // popup opens cleanly without clipping inside rounded inset cards.
        alignItemWithTrigger={false}
        align="end"
        className={contentClassName}
      >
        <SelectGroup>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

/** Map Record<value, label> → DashboardSelectOption[] preserving key order. */
export function optionsFromRecord<T extends string>(
  labels: Record<T, string>,
): DashboardSelectOption<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));
}
