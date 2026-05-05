import { createFileRoute } from "@tanstack/react-router";
import { BedBoardView } from "../components/facilities/BedBoardView";

export const Route = createFileRoute("/_authenticated/_admin/facilities")({
  component: BedBoardView,
});
