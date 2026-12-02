import {
  OperationsWorklist,
  type OperationsColumn,
  type OperationsWorklistProps,
} from "@/components/operations/OperationsWorklist";

export {
  StatusPill,
  formatOperationsDateTime as formatFacilitiesDate,
} from "@/components/operations/OperationsWorklist";

export type FacilitiesOperationsColumn<T> = OperationsColumn<T>;

/** Facilities operations preset of the shared OperationsWorklist. */
export function FacilitiesOperationsWorklist<T>(props: Omit<OperationsWorklistProps<T>, "eyebrow" | "subject">) {
  return <OperationsWorklist<T> eyebrow="Facilities operations" subject="facilities worklist" {...props} />;
}
