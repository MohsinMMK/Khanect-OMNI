import { Card, CardContent, CardHeader, CardTitle } from "@khanect/ui";

export type DepartmentOccupancyItem = {
  name: string;
  occupancy: number;
  detail: string;
};

type DepartmentOccupancyCardProps = {
  occupancy: number;
  comparisonLabel: string;
  departments: DepartmentOccupancyItem[];
};

const TOTAL_SEGMENTS = 24;

function getSegmentGeometry(index: number, totalSegments: number) {
  const t = index / (totalSegments - 1);
  const theta = Math.PI - t * Math.PI;
  const cx = 152;
  const cy = 140;
  const radius = 108;
  const x = cx + radius * Math.cos(theta);
  const y = cy - radius * Math.sin(theta);
  const rotation = 90 - (theta * 180) / Math.PI;

  return { x, y, rotation };
}

function getSegmentColor(index: number, activeSegments: number) {
  if (index >= activeSegments) {
    return "var(--muted)";
  }

  // Use primary (emerald) token with varying opacity for gradient effect
  const opacitySteps = [
    "1", "0.95", "0.9", "0.85", "0.8", "0.75",
    "0.7", "0.65", "0.6", "0.55", "0.5", "0.45",
    "0.4", "0.35", "0.3", "0.25", "0.2", "0.15",
  ];

  return `color-mix(in oklab, var(--primary) ${parseFloat(opacitySteps[Math.min(index, opacitySteps.length - 1)]) * 100}%, transparent)`;
}

export function DepartmentOccupancyCard({
  occupancy,
  comparisonLabel,
  departments,
}: DepartmentOccupancyCardProps) {
  const activeSegments = Math.max(1, Math.round((occupancy / 100) * TOTAL_SEGMENTS));
  const gaugeSegments = Array.from({ length: TOTAL_SEGMENTS }, (_, index) => ({
    index,
    color: getSegmentColor(index, activeSegments),
    ...getSegmentGeometry(index, TOTAL_SEGMENTS),
  }));

  return (
    <Card className="h-full overflow-hidden border-transparent ring-0 bg-background/80 shadow-[0_0_24px_rgba(15,23,42,0.08)] backdrop-blur-sm">
      <CardHeader className="shrink-0 pb-3">
        <CardTitle className="text-lg font-semibold">Department Occupancy</CardTitle>
      </CardHeader>
      <CardContent className="flex h-full min-h-0 flex-col gap-3">
        <div className="flex min-h-0 flex-[0.95] items-center rounded-2xl bg-muted/20 px-3 py-3 backdrop-blur-sm">
          <div className="mx-auto h-full w-full max-w-[290px]">
            <svg
              viewBox="0 0 320 190"
              role="img"
              aria-label={`Department occupancy is ${occupancy}% ${comparisonLabel}`}
              className="h-full w-full"
            >
              {gaugeSegments.map((segment) => (
                <rect
                  key={segment.index}
                  data-segment="department-gauge-pill"
                  x={segment.x - 5.5}
                  y={segment.y - 14}
                  width={11}
                  height={28}
                  rx={5.5}
                  fill={segment.color}
                  transform={`rotate(${segment.rotation} ${segment.x} ${segment.y})`}
                />
              ))}
              <text x="152" y="126" textAnchor="middle" fill="var(--foreground)" fontSize="24" fontWeight="700">
                {occupancy}%
              </text>
              <text x="152" y="145" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11.5">
                {comparisonLabel}
              </text>
            </svg>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Departments
            </h3>
            <span className="text-xs text-muted-foreground">Occupancy</span>
          </div>

          <div className="grid min-h-0 flex-1 auto-rows-fr gap-2">
            {departments.map((department) => (
              <div
                key={department.name}
                className="flex min-h-0 items-center rounded-2xl bg-muted/20 px-3 py-2 backdrop-blur-sm"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-block size-2.5 rounded-full bg-primary"
                      />
                      <p className="text-sm font-semibold text-foreground">{department.name}</p>
                    </div>
                    <p className="pl-4 text-[11px] text-muted-foreground">{department.detail}</p>
                  </div>
                  <span className="text-sm font-semibold text-foreground">{department.occupancy}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
