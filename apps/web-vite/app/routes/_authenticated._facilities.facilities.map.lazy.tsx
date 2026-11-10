import { createLazyFileRoute } from "@tanstack/react-router";
import { ContentSkeleton } from "../components/shell/ContentSkeleton";
import { BuildingIcon, CircleAlertIcon, CompassIcon, MapPinIcon } from "lucide-react";
import { Card, CardContent } from "@khanect/ui";
import { cn } from "@khanect/ui";
import { PageHeader, PageSurface, shellContentFillClass } from "../components/shell/PageSurface";

export const Route = createLazyFileRoute("/_authenticated/_facilities/facilities/map")({
  component: FacilitiesMapPage,
  pendingComponent: ContentSkeleton,
});

function FacilitiesMapPage() {
  // Placeholder map component - interactive map would be implemented here
  return (
    <PageSurface className={cn("flex flex-col", shellContentFillClass)}>
      <PageHeader title={"Facility Map"} description={"Interactive floor plan and location tracking"} />

      <Card>
        <CardContent className="flex min-h-[400px] flex-col items-center justify-center p-8">
          <div className="w-full max-w-2xl">
            {/* Placeholder Grid representing floor plan */}
            <div className="mb-8 grid grid-cols-4 gap-4">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className={`aspect-square rounded-2xl border-2 flex items-center justify-center ${
                    i === 5
                      ? "border-destructive/40 bg-destructive/5"
                      : i === 10
                        ? "border-border/40 bg-secondary/5"
                        : i === 3
                          ? "border-primary/40 bg-primary/5"
                          : "border-dashed border-border"
                  }`}
                >
                  {i === 5 && <CircleAlertIcon className="h-6 w-6 text-destructive" />}
                  {i === 10 && <CompassIcon className="h-6 w-6 text-muted-foreground" />}
                  {i === 3 && <MapPinIcon className="h-6 w-6 text-primary" />}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 justify-center">
              <div className="flex items-center gap-2">
                <div className="size-4 rounded border border-destructive/40 bg-destructive/5" />
                <span className="text-sm text-muted-foreground">Critical Alert</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-4 rounded border border-border/40 bg-secondary/5" />
                <span className="text-sm text-muted-foreground">In Progress</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-4 rounded border border-primary/40 bg-primary/5" />
                <span className="text-sm text-muted-foreground">Staff Location</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="size-4 rounded border-2 border-dashed border-border" />
                <span className="text-sm text-muted-foreground">Available</span>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <BuildingIcon className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="text-lg font-medium">Interactive Map</h3>
            <p className="text-muted-foreground mt-2 max-w-md">
              Full interactive facility map with real-time staff locations, job markers, and
              navigation will be implemented here.
            </p>
          </div>
        </CardContent>
      </Card>
    </PageSurface>
  );
}
