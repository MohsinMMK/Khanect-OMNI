/**
 * Dashboard-local compact Select composition (base-luma / @khanect/ui).
 *
 * - coss anatomy: Select(items) > SelectTrigger size="sm" > SelectValue;
 *   SelectPopup > SelectGroup > SelectItem
 * - Passes `items` so closed SelectValue shows the matching option label
 *   (not raw value / placeholder drift)
 * - Content-width trigger (w-fit + max-w-full, overriding coss w-full/min-w-36);
 *   no fixed 8.5rem/9.5rem
 * - Does not restyle packages/ui Select globally
 */
import {
  Select,
  SelectPopup,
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
        // coss SelectTrigger does not emit data-size; keep it as a stable hook for
        // dashboard card tests and data-[size] selectors.
        data-size="sm"
        aria-label={ariaLabel}
        className={cn(
          // coss sm = min-h-8 (min-h-7 on sm+). coss defaults to w-full min-w-36;
          // dense toolbars want content width capped to the toolbar instead.
          "w-fit max-w-full min-w-0",
          triggerClassName,
          className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectPopup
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
      </SelectPopup>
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
