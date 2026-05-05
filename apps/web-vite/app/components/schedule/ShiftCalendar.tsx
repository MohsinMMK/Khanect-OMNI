import * as React from "react";
import {
  Badge,
  Button,
  ButtonGroup,
  cn,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@khanect/ui";
import {
  Calendar,
  CaretLeft,
  CaretRight,
  Clock,
  User,
  WarningCircle,
} from "../icons/phosphor";

type StaffRole = "doctor" | "nurse" | "admin";

interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  initials: string;
}

interface Shift {
  id: string;
  staffId: string;
  date: Date;
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
  department: string;
}

type CalendarView = "week" | "month";

const STAFF: StaffMember[] = [
  { id: "s1", name: "Dr. Sarah Chen", role: "doctor", initials: "SC" },
  { id: "s2", name: "Dr. James Wilson", role: "doctor", initials: "JW" },
  { id: "s3", name: "Emily Rodriguez", role: "nurse", initials: "ER" },
  { id: "s4", name: "Michael Park", role: "nurse", initials: "MP" },
  { id: "s5", name: "Lisa Thompson", role: "nurse", initials: "LT" },
  { id: "s6", name: "David Kim", role: "admin", initials: "DK" },
  { id: "s7", name: "Anna Patel", role: "admin", initials: "AP" },
];

const DEPARTMENTS = ["ER", "ICU", "General", "Pediatrics", "Surgery", "Outpatient"];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateMockShifts(weekStart: Date): Shift[] {
  const shifts: Shift[] = [];

  STAFF.forEach((staff) => {
    const workDays = randomInt(3, 5);
    const days = new Set<number>();
    while (days.size < workDays) {
      days.add(randomInt(0, 6));
    }

    days.forEach((dayOffset) => {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + dayOffset);

      const startHour = randomInt(6, 14);
      const shiftLength = staff.role === "doctor" ? randomInt(8, 12) : randomInt(6, 10);
      let endHour = startHour + shiftLength;
      let endMinute = 0;

      if (endHour > 23) {
        endHour = 23;
        endMinute = 30;
      }

      shifts.push({
        id: `${staff.id}-${dayOffset}`,
        staffId: staff.id,
        date,
        startHour,
        startMinute: 0,
        endHour,
        endMinute,
        department: DEPARTMENTS[randomInt(0, DEPARTMENTS.length - 1)],
      });
    });
  });

  return shifts;
}

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d;
}

function addDays(date: Date, amount: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + amount);
  return d;
}

function addMonths(date: Date, amount: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + amount);
  return d;
}

function startOfMonth(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(1);
  return d;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function formatTime(hour: number, minute: number): string {
  const h = hour.toString().padStart(2, "0");
  const m = minute.toString().padStart(2, "0");
  return `${h}:${m}`;
}

function formatDuration(
  startHour: number,
  startMinute: number,
  endHour: number,
  endMinute: number,
): string {
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;
  const diff = end - start;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

const COVERAGE_START = 8;
const COVERAGE_END = 18;

function hasCoverageGap(shiftsForDay: Shift[]): boolean {
  if (shiftsForDay.length === 0) return true;

  const coverageStart = COVERAGE_START * 60;
  const coverageEnd = COVERAGE_END * 60;

  const intervals = shiftsForDay
    .map((s) => ({
      start: s.startHour * 60 + s.startMinute,
      end: s.endHour * 60 + s.endMinute,
    }))
    .sort((a, b) => a.start - b.start);

  const merged: Array<{ start: number; end: number }> = [];
  for (const interval of intervals) {
    const last = merged[merged.length - 1];
    if (!last || last.end < interval.start) {
      merged.push({ ...interval });
    } else {
      last.end = Math.max(last.end, interval.end);
    }
  }

  let currentEnd = coverageStart;
  for (const interval of merged) {
    if (interval.start > currentEnd) return true;
    currentEnd = Math.max(currentEnd, interval.end);
    if (currentEnd >= coverageEnd) return false;
  }

  return currentEnd < coverageEnd;
}

const ROLE_META: Record<
  StaffRole,
  {
    label: string;
    badge: string;
    block: string;
    bar: string;
    dot: string;
  }
> = {
  doctor: {
    label: "Doctor",
    badge: "bg-primary/15 text-primary border-primary/30",
    block: "bg-primary/[0.12] hover:bg-primary/[0.18] ring-primary/20",
    bar: "bg-primary",
    dot: "bg-primary",
  },
  nurse: {
    label: "Nurse",
    badge: "bg-secondary/80 text-secondary-foreground border-secondary/50",
    block: "bg-secondary/40 hover:bg-secondary/50 ring-secondary/30",
    bar: "bg-secondary",
    dot: "bg-secondary",
  },
  admin: {
    label: "Admin",
    badge: "bg-muted text-muted-foreground border-border",
    block: "bg-muted/70 hover:bg-muted ring-muted-foreground/20",
    bar: "bg-muted-foreground/60",
    dot: "bg-muted-foreground/60",
  },
};

export function ShiftCalendar() {
  const [view, setView] = React.useState<CalendarView>("week");
  const [anchor, setAnchor] = React.useState<Date>(() => new Date());
  const [selectedShift, setSelectedShift] = React.useState<Shift | null>(null);
  const [selectedStaff, setSelectedStaff] = React.useState<StaffMember | null>(null);

  const today = new Date();

  const weekStart = startOfWeek(anchor);
  const shifts = React.useMemo(() => generateMockShifts(weekStart), [weekStart]);

  const weekDays = React.useMemo(() => {
    const start = startOfWeek(anchor);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [anchor]);

  const handlePrev = () => {
    if (view === "week") {
      setAnchor((prev) => addDays(prev, -7));
    } else {
      setAnchor((prev) => addMonths(prev, -1));
    }
  };

  const handleNext = () => {
    if (view === "week") {
      setAnchor((prev) => addDays(prev, 7));
    } else {
      setAnchor((prev) => addMonths(prev, 1));
    }
  };

  const handleToday = () => setAnchor(new Date());

  const getShiftsForDay = React.useCallback(
    (day: Date) => shifts.filter((s) => isSameDay(s.date, day)),
    [shifts],
  );

  const getShiftsForStaffAndDay = React.useCallback(
    (staffId: string, day: Date) =>
      shifts.filter((s) => s.staffId === staffId && isSameDay(s.date, day)),
    [shifts],
  );

  const formatRangeLabel = () => {
    if (view === "week") {
      const start = weekDays[0];
      const end = weekDays[6];
      const sameMonth = start.getMonth() === end.getMonth();
      const startStr = start.toLocaleDateString([], {
        month: "short",
        day: "numeric",
      });
      const endStr = end.toLocaleDateString([], {
        month: sameMonth ? undefined : "short",
        day: "numeric",
        year: "numeric",
      });
      return `${startStr} \u2013 ${endStr}`;
    }
    return anchor.toLocaleDateString([], { month: "long", year: "numeric" });
  };

  return (
    <div className="flex flex-col gap-5">
      <header className="relative overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-card via-card to-card/60 p-5">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.04] mix-blend-soft-light"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--foreground) 1px, transparent 0)",
            backgroundSize: "16px 16px",
          }}
        />
        <div className="relative flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="mt-1 inline-flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/20">
                <Calendar size={20} weight="duotone" />
              </span>
              <div className="gap-y-1">
                <p className="text-[0.625rem] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Staff roster
                </p>
                <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
                  Shift Calendar
                </h1>
                <p className="text-xs text-muted-foreground">
                  {STAFF.length} staff members • {shifts.length} scheduled shifts
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleToday}>
                Today
              </Button>
              <ButtonGroup>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Previous"
                  onClick={handlePrev}
                >
                  <CaretLeft />
                </Button>
                <Button
                  variant="outline"
                  size="icon-sm"
                  aria-label="Next"
                  onClick={handleNext}
                >
                  <CaretRight />
                </Button>
              </ButtonGroup>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Tabs
              value={view}
              onValueChange={(v) => setView(v as CalendarView)}
            >
              <TabsList>
                <TabsTrigger value="week">Week</TabsTrigger>
                <TabsTrigger value="month">Month</TabsTrigger>
              </TabsList>
            </Tabs>

            <span className="text-sm font-medium text-foreground">
              {formatRangeLabel()}
            </span>

            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-primary" />
                <span className="text-xs text-muted-foreground">Doctor</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-secondary" />
                <span className="text-xs text-muted-foreground">Nurse</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-muted-foreground/60" />
                <span className="text-xs text-muted-foreground">Admin</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {view === "week" && (
        <WeekView
          weekDays={weekDays}
          staff={STAFF}
          shifts={shifts}
          today={today}
          getShiftsForStaffAndDay={getShiftsForStaffAndDay}
          getShiftsForDay={getShiftsForDay}
          onShiftClick={(shift) => {
            setSelectedShift(shift);
            setSelectedStaff(
              STAFF.find((s) => s.id === shift.staffId) ?? null,
            );
          }}
        />
      )}

      {view === "month" && (
        <MonthView
          anchor={anchor}
          staff={STAFF}
          shifts={shifts}
          today={today}
          getShiftsForDay={getShiftsForDay}
          onShiftClick={(shift) => {
            setSelectedShift(shift);
            setSelectedStaff(
              STAFF.find((s) => s.id === shift.staffId) ?? null,
            );
          }}
        />
      )}

      <Sheet
        open={Boolean(selectedShift)}
        onOpenChange={(open) => {
          if (!open) setSelectedShift(null);
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-md">
          {selectedShift && selectedStaff && (
            <>
              <SheetHeader>
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-muted font-heading text-sm font-semibold">
                    {selectedStaff.initials}
                  </span>
                  <div>
                    <SheetTitle>{selectedStaff.name}</SheetTitle>
                    <SheetDescription>
                      <Badge
                        variant="outline"
                        className={cn(
                          "mt-1 text-xs",
                          ROLE_META[selectedStaff.role].badge,
                        )}
                      >
                        {ROLE_META[selectedStaff.role].label}
                      </Badge>
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>
              <div className="flex flex-col gap-4 p-6">
                <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 p-3">
                  <Calendar className="size-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Date</p>
                    <p className="text-sm font-medium text-foreground">
                      {selectedShift.date.toLocaleDateString([], {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 p-3">
                  <Clock className="size-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">Time</p>
                    <p className="text-sm font-medium text-foreground">
                      {formatTime(
                        selectedShift.startHour,
                        selectedShift.startMinute,
                      )}{" "}
                      –{" "}
                      {formatTime(
                        selectedShift.endHour,
                        selectedShift.endMinute,
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDuration(
                        selectedShift.startHour,
                        selectedShift.startMinute,
                        selectedShift.endHour,
                        selectedShift.endMinute,
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/30 p-3">
                  <User className="size-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Department
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {selectedShift.department}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function WeekView({
  weekDays,
  staff,
  shifts,
  today,
  getShiftsForStaffAndDay,
  getShiftsForDay,
  onShiftClick,
}: {
  weekDays: Date[];
  staff: StaffMember[];
  shifts: Shift[];
  today: Date;
  getShiftsForStaffAndDay: (staffId: string, day: Date) => Shift[];
  getShiftsForDay: (day: Date) => Shift[];
  onShiftClick: (shift: Shift) => void;
}) {
  const gapDays = weekDays.map((day) => hasCoverageGap(getShiftsForDay(day)));

  return (
    <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div
        className="grid border-b border-border/60"
        style={{ gridTemplateColumns: "12rem repeat(7, minmax(0, 1fr))" }}
      >
        <div className="border-r border-border/60 p-3">
          <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
            Staff
          </span>
        </div>
        {weekDays.map((day, idx) => {
          const isToday = isSameDay(day, today);
          const hasGap = gapDays[idx];
          const dayShifts = getShiftsForDay(day);

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "flex flex-col items-center gap-1 border-r border-border/60 p-3 text-center last:border-r-0",
                hasGap && "bg-destructive/[0.04]",
                isToday && "bg-primary/[0.04]",
              )}
            >
              <span className="text-[0.625rem] font-semibold uppercase tracking-wider text-muted-foreground">
                {day.toLocaleDateString([], { weekday: "short" })}
              </span>
              <span
                className={cn(
                  "inline-flex size-8 items-center justify-center rounded-full font-heading text-sm font-semibold tabular-nums",
                  isToday
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground",
                )}
              >
                {day.getDate()}
              </span>
              {hasGap ? (
                <span className="inline-flex items-center gap-1 text-[0.55rem] font-semibold text-destructive">
                  <WarningCircle className="size-3" />
                  Gap
                </span>
              ) : (
                <span className="text-[0.55rem] text-muted-foreground tabular-nums">
                  {dayShifts.length} shifts
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="divide-y divide-border/40">
        {staff.map((member) => (
          <div
            key={member.id}
            className="grid items-stretch"
            style={{
              gridTemplateColumns: "12rem repeat(7, minmax(0, 1fr))",
            }}
          >
            <div className="flex items-center gap-2.5 border-r border-border/60 p-3">
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-muted font-heading text-xs font-semibold">
                {member.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-foreground">
                  {member.name}
                </p>
                <Badge
                  variant="outline"
                  className={cn(
                    "mt-0.5 text-[0.625rem]",
                    ROLE_META[member.role].badge,
                  )}
                >
                  {ROLE_META[member.role].label}
                </Badge>
              </div>
            </div>

            {weekDays.map((day, dayIdx) => {
              const dayShifts = getShiftsForStaffAndDay(member.id, day);
              const hasGap = gapDays[dayIdx];

              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "flex flex-col gap-1 border-r border-border/60 p-2 last:border-r-0",
                    hasGap && "bg-destructive/[0.03]",
                  )}
                >
                  {dayShifts.map((shift) => (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => onShiftClick(shift)}
                      className={cn(
                        "group relative flex flex-col gap-0.5 overflow-hidden rounded-md px-2 py-1.5 text-left ring-1 transition-all",
                        ROLE_META[member.role].block,
                        "hover:ring-2",
                      )}
                    >
                      <span
                        className={cn(
                          "absolute inset-y-1.5 left-1 w-[2px] rounded-full",
                          ROLE_META[member.role].bar,
                        )}
                      />
                      <div className="ml-2 flex items-center gap-1">
                        <Clock className="size-3 text-muted-foreground" />
                        <span className="text-[0.625rem] font-semibold tabular-nums text-foreground/80">
                          {formatTime(shift.startHour, shift.startMinute)}{" "}
                          –{" "}
                          {formatTime(shift.endHour, shift.endMinute)}
                        </span>
                      </div>
                      <span className="ml-2 truncate text-[0.55rem] text-muted-foreground">
                        {shift.department}
                      </span>
                    </button>
                  ))}
                  {dayShifts.length === 0 && (
                    <div className="flex h-full min-h-[3rem] items-center justify-center">
                      <span className="text-[0.625rem] text-muted-foreground/50">
                        —
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between border-t border-border/60 bg-card/90 px-4 py-2 text-[0.625rem] uppercase tracking-wider text-muted-foreground">
        <span>
          Mon – Sun • {shifts.length} shifts
        </span>
        <span className="tabular-nums">
          {gapDays.filter(Boolean).length} coverage gap
          {gapDays.filter(Boolean).length === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

function MonthView({
  anchor,
  staff,
  shifts,
  today,
  getShiftsForDay,
  onShiftClick,
}: {
  anchor: Date;
  staff: StaffMember[];
  shifts: Shift[];
  today: Date;
  getShiftsForDay: (day: Date) => Shift[];
  onShiftClick: (shift: Shift) => void;
}) {
  const firstDayOfMonth = startOfMonth(anchor);
  const startDayOffset = firstDayOfMonth.getDay();
  const gridStart = addDays(firstDayOfMonth, -startDayOffset);
  const days = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  const weekLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="overflow-hidden rounded-3xl border border-border/70 bg-card">
      <div className="grid grid-cols-7 border-b border-border/60">
        {weekLabels.map((label, idx) => (
          <div
            key={label}
            className={cn(
              "px-3 py-2 text-[0.625rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground",
              idx > 0 && "border-l border-border/60",
            )}
          >
            {label}
          </div>
        ))}
      </div>

      <div
        className="grid grid-cols-7"
        style={{ gridAutoRows: "minmax(8rem, 1fr)" }}
      >
        {days.map((day, idx) => {
          const inMonth = isSameMonth(day, anchor);
          const isToday = isSameDay(day, today);
          const dayShifts = getShiftsForDay(day);
          const hasGap = hasCoverageGap(dayShifts);

          return (
            <div
              key={day.toISOString()}
              className={cn(
                "group relative flex flex-col gap-1 border-l border-t border-border/50 p-2 transition-colors",
                idx % 7 === 0 && "border-l-0",
                idx < 7 && "border-t-0",
                inMonth ? "bg-card" : "bg-muted/15",
                hasGap && inMonth && "bg-destructive/[0.04]",
                "hover:bg-muted/20",
              )}
            >
              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "inline-flex size-7 items-center justify-center rounded-full font-heading text-xs font-semibold tabular-nums",
                    !inMonth && "text-muted-foreground/60",
                    inMonth && !isToday && "text-foreground",
                    isToday && "bg-primary text-primary-foreground",
                  )}
                >
                  {day.getDate()}
                </span>
                {hasGap && inMonth && (
                  <WarningCircle className="size-3.5 text-destructive" />
                )}
                {!hasGap && dayShifts.length > 0 && (
                  <span className="text-[0.55rem] font-semibold uppercase tracking-wider text-muted-foreground tabular-nums">
                    {dayShifts.length}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col gap-1 overflow-hidden">
                {dayShifts.slice(0, 4).map((shift) => {
                  const member = staff.find((s) => s.id === shift.staffId);
                  if (!member) return null;
                  return (
                    <button
                      key={shift.id}
                      type="button"
                      onClick={() => onShiftClick(shift)}
                      className={cn(
                        "group/event flex items-center gap-1.5 overflow-hidden rounded-md px-1.5 py-1 text-left ring-1 transition-all",
                        ROLE_META[member.role].block,
                        "hover:ring-2",
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 shrink-0 rounded-full",
                          ROLE_META[member.role].dot,
                        )}
                      />
                      <span className="shrink-0 text-[0.55rem] font-semibold tabular-nums text-foreground/70">
                        {formatTime(shift.startHour, shift.startMinute)}
                      </span>
                      <span className="truncate text-[0.625rem] font-medium text-foreground">
                        {member.name.split(" ").pop()}
                      </span>
                    </button>
                  );
                })}
                {dayShifts.length > 4 && (
                  <span className="text-[0.55rem] font-semibold text-muted-foreground">
                    +{dayShifts.length - 4} more
                  </span>
                )}
                {dayShifts.length === 0 && inMonth && (
                  <div className="flex flex-1 items-center justify-center">
                    <span className="text-[0.625rem] text-muted-foreground/40">
                      No shifts
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between border-t border-border/60 bg-card/90 px-4 py-2 text-[0.625rem] uppercase tracking-wider text-muted-foreground">
        <span>
          {anchor.toLocaleDateString([], { month: "long", year: "numeric" })}
        </span>
        <span className="tabular-nums">
          {shifts.length} shifts •{" "}
          {
            days.filter(
              (d) => isSameMonth(d, anchor) && hasCoverageGap(getShiftsForDay(d)),
            ).length
          }{" "}
          gaps
        </span>
      </div>
    </div>
  );
}
