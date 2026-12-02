import {
  OperationsWorklist,
  type OperationsColumn,
  type OperationsWorklistProps,
} from "@/components/operations/OperationsWorklist";

export {
  StatusPill,
  formatOperationsInr as formatInsuranceAmount,
  formatOperationsDate as formatInsuranceDate,
} from "@/components/operations/OperationsWorklist";

export type InsuranceTPAColumn<T> = OperationsColumn<T>;

/** Insurance / TPA preset of the shared OperationsWorklist. */
export function InsuranceTPAWorklist<T>(props: Omit<OperationsWorklistProps<T>, "eyebrow" | "subject">) {
  return <OperationsWorklist<T> eyebrow="Insurance / TPA" subject="TPA worklist" {...props} />;
}
