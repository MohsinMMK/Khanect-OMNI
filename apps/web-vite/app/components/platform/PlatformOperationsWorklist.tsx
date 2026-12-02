import {
  OperationsWorklist,
  type OperationsColumn,
  type OperationsWorklistProps,
} from "@/components/operations/OperationsWorklist";

export {
  StatusPill,
  formatOperationsDateTime as formatPlatformDate,
} from "@/components/operations/OperationsWorklist";

export type PlatformOperationsColumn<T> = OperationsColumn<T>;

/** Platform operations preset of the shared OperationsWorklist. */
export function PlatformOperationsWorklist<T>(props: Omit<OperationsWorklistProps<T>, "eyebrow" | "subject">) {
  return <OperationsWorklist<T> eyebrow="Platform operations" subject="platform worklist" {...props} />;
}
