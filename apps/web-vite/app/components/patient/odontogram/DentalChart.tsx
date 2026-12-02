"use client";

import { useState } from "react";
import { Badge, Card, cn } from "@khanect/ui";

interface Tooth {
  number: number;
  condition?: "healthy" | "caries" | "filled" | "missing" | "root_canal";
  notes?: string;
}

interface DentalChartProps {
  teeth?: Tooth[];
  selectedTooth?: number | null;
  onToothClick?: (toothNumber: number) => void;
  readOnly?: boolean;
}

// Universal Numbering System - teeth positions (simplified circular layout)
const TEETH_POSITIONS: Record<number, { cx: number; cy: number; angle: number }> = {
  // Upper right (1-8)
  1: { cx: 150, cy: 80, angle: 0 },
  2: { cx: 165, cy: 82, angle: 15 },
  3: { cx: 178, cy: 88, angle: 30 },
  4: { cx: 188, cy: 98, angle: 45 },
  5: { cx: 195, cy: 110, angle: 60 },
  6: { cx: 200, cy: 125, angle: 75 },
  7: { cx: 202, cy: 140, angle: 90 },
  8: { cx: 200, cy: 155, angle: 105 },
  // Upper left (9-16)
  9: { cx: 200, cy: 170, angle: 120 },
  10: { cx: 195, cy: 185, angle: 135 },
  11: { cx: 188, cy: 197, angle: 150 },
  12: { cx: 178, cy: 207, angle: 165 },
  13: { cx: 165, cy: 213, angle: 180 },
  14: { cx: 150, cy: 215, angle: 195 },
  15: { cx: 135, cy: 213, angle: 210 },
  16: { cx: 122, cy: 207, angle: 225 },
  // Lower left (17-24)
  17: { cx: 112, cy: 197, angle: 240 },
  18: { cx: 105, cy: 185, angle: 255 },
  19: { cx: 100, cy: 170, angle: 270 },
  20: { cx: 98, cy: 155, angle: 285 },
  21: { cx: 100, cy: 140, angle: 300 },
  22: { cx: 105, cy: 125, angle: 315 },
  23: { cx: 112, cy: 110, angle: 330 },
  24: { cx: 122, cy: 98, angle: 345 },
  // Lower right (25-32) - wisdom teeth
  25: { cx: 60, cy: 140, angle: 90 },
  26: { cx: 62, cy: 125, angle: 75 },
  27: { cx: 68, cy: 110, angle: 60 },
  28: { cx: 78, cy: 98, angle: 45 },
  29: { cx: 88, cy: 88, angle: 30 },
  30: { cx: 102, cy: 82, angle: 15 },
  31: { cx: 115, cy: 80, angle: 0 },
  32: { cx: 130, cy: 82, angle: -15 },
};

// Upper arch teeth (1-16)
const UPPER_TEETH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
// Lower arch teeth (17-32)
const LOWER_TEETH = [17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];

/**
 * Every condition uses theme tokens. The two findings get a chart colour: a light tint of it as the
 * fill and the full colour as the outline, so the number on top stays readable in light and dark.
 */
const CONDITION_COLORS: Record<string, string> = {
  healthy: "fill-card stroke-border",
  caries: "fill-chart-2/30 stroke-chart-2",
  filled: "fill-muted stroke-muted-foreground",
  missing: "fill-transparent stroke-border",
  root_canal: "fill-chart-4/30 stroke-chart-4",
};

function ToothShape({
  tooth,
  isSelected,
  onClick,
  readOnly,
}: {
  tooth: Tooth;
  isSelected: boolean;
  onClick: () => void;
  readOnly?: boolean;
}) {
  const pos = TEETH_POSITIONS[tooth.number];
  if (!pos) return null;

  const colorClass = CONDITION_COLORS[tooth.condition || "healthy"];

  return (
    <g
      className={cn(
        "cursor-pointer transition-all duration-200",
        !readOnly && "hover:opacity-80",
        isSelected && "filter drop-shadow-none",
      )}
      onClick={onClick}
    >
      {/* Tooth shape - simplified rectangular with rounded corners */}
      <rect
        x={pos.cx - 12}
        y={pos.cy - 16}
        width={24}
        height={32}
        rx={6}
        className={cn(colorClass, "stroke-2", isSelected && "stroke-primary stroke-[3px]")}
        transform={`rotate(${pos.angle}, ${pos.cx}, ${pos.cy})`}
      />
      {/* Tooth number */}
      <text
        x={pos.cx}
        y={pos.cy}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={8}
        className={cn(
          "font-medium select-none",
          tooth.condition === "caries" || tooth.condition === "root_canal"
            ? "fill-foreground"
            : "fill-muted-foreground",
        )}
        transform={`rotate(${-pos.angle}, ${pos.cx}, ${pos.cy})`}
      >
        {tooth.number}
      </text>
    </g>
  );
}

export function DentalChart({
  teeth = [],
  selectedTooth: controlledSelected,
  onToothClick,
  readOnly = false,
}: DentalChartProps) {
  const [internalSelected, setInternalSelected] = useState<number | null>(null);
  const selectedTooth = controlledSelected ?? internalSelected;

  // Create default teeth if none provided
  const allTeeth: Tooth[] =
    teeth.length > 0
      ? teeth
      : Array.from({ length: 32 }, (_, i) => ({
          number: i + 1,
          condition: "healthy",
        }));

  // Mock some teeth with conditions for demo
  const demoTeeth = allTeeth.map((tooth) => {
    if (tooth.number === 22)
      return { ...tooth, condition: "caries" as const, notes: "Advanced Decay" };
    if (tooth.number === 18)
      return { ...tooth, condition: "caries" as const, notes: "Decay in pulp" };
    return tooth;
  });

  const handleToothClick = (toothNumber: number) => {
    if (readOnly) return;
    setInternalSelected(toothNumber);
    onToothClick?.(toothNumber);
  };

  return (
    <div className="flex gap-8">
      {/* Odontogram SVG */}
      <Card className="shrink-0 overflow-hidden">
        <svg width="280" height="280" viewBox="0 0 280 280">
          {/* Center divider lines */}
          <line
            x1="150"
            y1="40"
            x2="150"
            y2="240"
            className="stroke-border"
            strokeDasharray="4"
          />
          <line
            x1="40"
            y1="150"
            x2="260"
            y2="150"
            className="stroke-border"
            strokeDasharray="4"
          />

          {/* Upper arch teeth */}
          {UPPER_TEETH.map((num) => {
            const tooth = demoTeeth.find((t) => t.number === num);
            if (!tooth) return null;
            return (
              <ToothShape
                key={tooth.number}
                tooth={tooth}
                isSelected={selectedTooth === tooth.number}
                onClick={() => handleToothClick(tooth.number)}
                readOnly={readOnly}
              />
            );
          })}

          {/* Lower arch teeth */}
          {LOWER_TEETH.map((num) => {
            const tooth = demoTeeth.find((t) => t.number === num);
            if (!tooth) return null;
            return (
              <ToothShape
                key={tooth.number}
                tooth={tooth}
                isSelected={selectedTooth === tooth.number}
                onClick={() => handleToothClick(tooth.number)}
                readOnly={readOnly}
              />
            );
          })}
        </svg>
      </Card>

      {/* Selected Tooth Info */}
      {selectedTooth && (
        <div className="flex-1">
          {(() => {
            const tooth = demoTeeth.find((t) => t.number === selectedTooth);
            if (!tooth) return null;
            return (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" size="lg">
                    #{tooth.number}
                  </Badge>
                  <span className="font-medium">
                    {tooth.number <= 16 ? "Maxillary" : "Mandibular"}{" "}
                    {tooth.number <= 8 || (tooth.number >= 25 && tooth.number <= 32)
                      ? "Right"
                      : "Left"}{" "}
                    {
                      [
                        "Central Incisor",
                        "Lateral Incisor",
                        "Canine",
                        "First Premolar",
                        "Second Premolar",
                        "First Molar",
                        "Second Molar",
                        "Third Molar",
                      ][(tooth.number - 1) % 8]
                    }
                  </span>
                </div>
                {tooth.notes && <div className="text-sm text-muted-foreground">{tooth.notes}</div>}
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
