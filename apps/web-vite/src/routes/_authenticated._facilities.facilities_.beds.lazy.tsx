import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { BedBoardPage } from "../components/facilities/BedBoardPage";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities_/beds")({
  component: BedBoardPage,
  pendingComponent: ContentSkeleton,
});
