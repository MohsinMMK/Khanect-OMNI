import {
  OperationsWorklist,
  type OperationsColumn,
  type OperationsWorklistProps,
} from "@/components/operations/OperationsWorklist";

export {
  StatusPill,
  formatOperationsInr as formatSupplyAmount,
  formatOperationsDate as formatSupplyDate,
} from "@/components/operations/OperationsWorklist";

export type SupplyChainColumn<T> = OperationsColumn<T>;

/** Supply chain preset of the shared OperationsWorklist. */
export function SupplyChainWorklist<T>(props: Omit<OperationsWorklistProps<T>, "eyebrow" | "subject">) {
  return <OperationsWorklist<T> eyebrow="Supply chain" subject="supply-chain worklist" {...props} />;
}
