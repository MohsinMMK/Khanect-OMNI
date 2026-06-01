// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, Badge } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_provider/ot/equipment")({
  component: OTEquipmentPage,
});

interface Equipment {
  id: string;
  name: string;
  equipment_type: string;
  status: string;
  maintenance_due?: string;
}

function OTEquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);

  useEffect(() => {
    setEquipment([
      { id: "1", name: "C-Arm X-Ray", equipment_type: "imaging", status: "available" },
      { id: "2", name: "Anesthesia Machine", equipment_type: "anesthesia", status: "in_use" },
      {
        id: "3",
        name: "Electrocautery Unit",
        equipment_type: "surgical",
        status: "maintenance",
        maintenance_due: "2026-05-15",
      },
      { id: "4", name: "Laparoscope", equipment_type: "endoscopy", status: "available" },
    ]);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">OT Equipment</h1>
        <p className="text-sm text-muted-foreground">Surgical equipment inventory and status</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {equipment.map((eq) => (
          <Card key={eq.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{eq.name}</CardTitle>
                <Badge
                  variant={
                    eq.status === "available"
                      ? "normal"
                      : eq.status === "in_use"
                        ? "warning"
                        : "critical"
                  }
                  className="capitalize"
                >
                  {eq.status.replace("_", " ")}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground">{eq.equipment_type}</p>
              {eq.maintenance_due && (
                <p className="text-sm text-destructive mt-1">
                  Maintenance due: {eq.maintenance_due}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
