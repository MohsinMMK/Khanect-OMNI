// @ts-nocheck
import { createLazyFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from "@khanect/ui";

export const Route = createLazyFileRoute("/_authenticated/_provider/ot/schedule")({
  component: OTSchedulePage,
});

interface OTSchedule {
  id: string;
  room_name: string;
  schedule_date: string;
  start_time: string;
  end_time: string;
  status: string;
}

function OTSchedulePage() {
  const [schedules, setSchedules] = useState<OTSchedule[]>([]);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    // TODO: wire to server function
    setSchedules([
      {
        id: "1",
        room_name: "OT-1",
        schedule_date: date,
        start_time: "08:00",
        end_time: "10:00",
        status: "scheduled",
      },
      {
        id: "2",
        room_name: "OT-2",
        schedule_date: date,
        start_time: "10:00",
        end_time: "12:00",
        status: "in_progress",
      },
      {
        id: "3",
        room_name: "OT-1",
        schedule_date: date,
        start_time: "14:00",
        end_time: "16:00",
        status: "scheduled",
      },
    ]);
  }, [date]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">OT Schedule</h2>
          <p className="text-sm text-muted-foreground">Operating theatre daily schedule</p>
        </div>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="h-9 rounded-3xl border border-input bg-background px-3 py-1 text-sm shadow-sm"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {schedules.map((s) => (
          <Card key={s.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{s.room_name}</CardTitle>
                <Badge
                  variant={
                    s.status === "in_progress"
                      ? "critical"
                      : s.status === "completed"
                        ? "normal"
                        : "warning"
                  }
                  className="capitalize"
                >
                  {s.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-sm text-muted-foreground">
                {s.start_time} — {s.end_time}
              </p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" variant="outline">
                  Book
                </Button>
                <Button size="sm" variant="ghost">
                  Staff
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
