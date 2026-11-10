import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { BuildingIcon, CircleAlertIcon, CompassIcon, MapPinIcon, type LucideIcon } from "lucide-react";
import {
  Badge,
  Card,
  CardPanel,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import { PageHeader, PageSurface, shellContentFillClass } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/map")({
  component: FacilitiesMapPage,
  pendingComponent: ContentSkeleton,
});

/** Placeholder markers by floor-plan cell. Only the critical marker is red. */
const MARKERS: Record<number, { label: string; icon: LucideIcon; iconClass: string }> = {
  5: { label: "Critical Alert", icon: CircleAlertIcon, iconClass: "text-destructive" },
  10: { label: "In Progress", icon: CompassIcon, iconClass: "text-muted-foreground" },
  3: { label: "Staff Location", icon: MapPinIcon, iconClass: "text-primary" },
};

const LEGEND = [
  { label: "Critical Alert", icon: CircleAlertIcon, variant: "destructive" },
  { label: "In Progress", icon: CompassIcon, variant: "secondary" },
  { label: "Staff Location", icon: MapPinIcon, variant: "outline" },
  { label: "Available", icon: null, variant: "outline" },
] as const;

function FacilitiesMapPage() {
  // Placeholder map component - interactive map would be implemented here
  return (
    <PageSurface className={cn("flex flex-col", shellContentFillClass)}>
      <PageHeader title={"Facility Map"} description={"Interactive floor plan and location tracking"} />

      <Card>
        <CardPanel className="flex min-h-[400px] flex-col items-center justify-center gap-8 p-8">
          <div className="flex w-full max-w-2xl flex-col gap-8">
            {/* Placeholder grid representing the floor plan */}
            <ul aria-label="Floor plan" className="grid grid-cols-4 gap-4">
              {Array.from({ length: 16 }, (_, i) => {
                const marker = MARKERS[i];
                const Icon = marker?.icon;
                return (
                  <Card
                    key={i}
                    render={<li />}
                    aria-label={marker?.label}
                    className="aspect-square items-center justify-center"
                  >
                    {Icon ? <Icon aria-hidden="true" className={cn("size-6", marker.iconClass)} /> : null}
                  </Card>
                );
              })}
            </ul>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-2">
              {LEGEND.map(({ label, icon: Icon, variant }) => (
                <Badge key={label} variant={variant}>
                  {Icon ? <Icon aria-hidden="true" /> : null}
                  {label}
                </Badge>
              ))}
            </div>
          </div>

          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BuildingIcon />
              </EmptyMedia>
              <EmptyTitle>Interactive Map</EmptyTitle>
              <EmptyDescription>
                Full interactive facility map with real-time staff locations, job markers, and navigation
                will be implemented here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardPanel>
      </Card>
    </PageSurface>
  );
}
