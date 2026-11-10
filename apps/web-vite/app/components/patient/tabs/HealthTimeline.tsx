"use client";

import { useState, useMemo } from "react";
import {
  Badge,
  Button,
  Card,
  CardPanel,
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
} from "@khanect/ui";
import { cn } from "@khanect/ui";
import {
  CalendarCheckIcon,
  FlaskConicalIcon,
  HeartPulseIcon,
  NotepadTextIcon,
  PillIcon,
} from "lucide-react";

type EventType = "visit" | "lab" | "medication" | "note" | "vital";
type ZoomLevel = "day" | "week" | "month" | "year";

interface TimelineEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  date: string;
  provider?: string;
  detail?: string;
}

const TYPE_META: Record<
  EventType,
  {
    label: string;
    Icon: typeof CalendarCheckIcon;
    colorClass: string;
    bgClass: string;
    borderClass: string;
    badgeVariant: "default" | "secondary" | "outline" | "destructive";
  }
> = {
  visit: {
    label: "Visit",
    Icon: CalendarCheckIcon,
    colorClass: "text-primary",
    bgClass: "bg-primary/10",
    borderClass: "border-primary/30",
    badgeVariant: "default",
  },
  lab: {
    label: "Lab",
    Icon: FlaskConicalIcon,
    colorClass: "text-secondary-foreground",
    bgClass: "bg-secondary",
    borderClass: "border-secondary",
    badgeVariant: "secondary",
  },
  medication: {
    label: "Medication",
    Icon: PillIcon,
    colorClass: "text-muted-foreground",
    bgClass: "bg-muted",
    borderClass: "border-border/30",
    badgeVariant: "outline",
  },
  note: {
    label: "Note",
    Icon: NotepadTextIcon,
    colorClass: "text-muted-foreground",
    bgClass: "bg-muted",
    borderClass: "border-muted-foreground/20",
    badgeVariant: "outline",
  },
  vital: {
    label: "Vital",
    Icon: HeartPulseIcon,
    colorClass: "text-primary",
    bgClass: "bg-primary/10",
    borderClass: "border-primary/30",
    badgeVariant: "outline",
  },
};

const ZOOM_DAYS: Record<ZoomLevel, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
};

const ZOOM_LABELS: Record<ZoomLevel, string> = {
  day: "Day",
  week: "Week",
  month: "Month",
  year: "Year",
};

function relativeDateLabel(iso: string): string {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(iso);
  d.setHours(0, 0, 0, 0);
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays === 7) return "1 week ago";
  if (diffDays < 14) return "1 week ago";
  const weeks = Math.round(diffDays / 7);
  if (weeks < 4) return `${weeks} weeks ago`;
  const months = Math.round(diffDays / 30);
  if (months < 12) return `${months} months ago`;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
}

const MOCK_EVENTS: TimelineEvent[] = [
  {
    id: "ev-1",
    type: "visit",
    title: "Annual Physical Examination",
    description: "Routine annual check-up with general physician.",
    date: "2026-05-05T09:00:00Z",
    provider: "Dr. Priya Sharma",
    detail:
      "Blood pressure 128/82, weight 72 kg, height 175 cm. Patient reported occasional headaches. Advised lifestyle modifications.",
  },
  {
    id: "ev-2",
    type: "lab",
    title: "Complete Blood Count (CBC)",
    description: "Routine CBC panel ordered.",
    date: "2026-05-04T08:30:00Z",
    provider: "Lab Technician Ravi",
    detail:
      "Hemoglobin 14.2 g/dL, WBC 6,500/uL, Platelets 250,000/uL. All parameters within normal limits.",
  },
  {
    id: "ev-3",
    type: "medication",
    title: "Metformin 500mg",
    description: "Prescription refilled for 30 days.",
    date: "2026-05-03T14:00:00Z",
    provider: "Dr. Priya Sharma",
    detail: "Continue twice daily with meals. Monitor blood glucose levels. Follow-up in 3 months.",
  },
  {
    id: "ev-4",
    type: "vital",
    title: "Vitals Check",
    description: "Morning vitals recorded by nursing staff.",
    date: "2026-05-03T07:15:00Z",
    provider: "Nurse Kavita Rao",
    detail: "Temp 98.4F, HR 72 bpm, RR 16, SpO2 98%, BP 126/80 mmHg.",
  },
  {
    id: "ev-5",
    type: "note",
    title: "Progress Note",
    description: "Patient reports improved sleep quality.",
    date: "2026-05-02T11:30:00Z",
    provider: "Dr. Arun Patel",
    detail:
      "Patient has been compliant with prescribed regimen. Sleep quality improved after adjusting dosage. No adverse effects noted.",
  },
  {
    id: "ev-6",
    type: "visit",
    title: "Cardiology Follow-up",
    description: "Post-procedure follow-up visit.",
    date: "2026-04-28T10:00:00Z",
    provider: "Dr. Vikram Mehta",
    detail:
      "ECG shows normal sinus rhythm. Patient cleared for moderate physical activity. Continue current cardiac medications.",
  },
  {
    id: "ev-7",
    type: "lab",
    title: "Lipid Profile",
    description: "Fasting lipid panel completed.",
    date: "2026-04-27T09:00:00Z",
    provider: "Lab Technician Ananya",
    detail:
      "Total cholesterol 190 mg/dL, HDL 52 mg/dL, LDL 110 mg/dL, Triglycerides 140 mg/dL. Within target ranges.",
  },
  {
    id: "ev-8",
    type: "medication",
    title: "Atorvastatin 20mg",
    description: "New prescription initiated.",
    date: "2026-04-25T16:00:00Z",
    provider: "Dr. Vikram Mehta",
    detail:
      "Once daily at bedtime. Recheck lipid panel in 8 weeks. Watch for muscle pain or weakness.",
  },
  {
    id: "ev-9",
    type: "vital",
    title: "Post-op Vitals",
    description: "Vitals monitored every 4 hours.",
    date: "2026-04-22T20:00:00Z",
    provider: "Nurse Ananya Desai",
    detail: "Temp 99.1F, HR 78 bpm, RR 18, SpO2 97%, BP 132/84 mmHg. Stable post-operative course.",
  },
  {
    id: "ev-10",
    type: "visit",
    title: "Knee Arthroscopy",
    description: "Minimally invasive knee surgery performed.",
    date: "2026-04-22T08:00:00Z",
    provider: "Dr. Arun Patel",
    detail:
      "Procedure completed without complications. Patient recovered well in PACU. Discharged same day with physiotherapy referral.",
  },
  {
    id: "ev-11",
    type: "note",
    title: "Pre-op Assessment",
    description: "Pre-operative evaluation and consent.",
    date: "2026-04-15T13:45:00Z",
    provider: "Dr. Arun Patel",
    detail:
      "Patient counseled on procedure risks and benefits. Consent obtained. Pre-op labs ordered. NPO from midnight.",
  },
  {
    id: "ev-12",
    type: "lab",
    title: "HbA1c Test",
    description: "Quarterly diabetes monitoring.",
    date: "2026-04-10T10:00:00Z",
    provider: "Lab Technician Ravi",
    detail: "HbA1c 6.8%, down from 7.4% three months ago. Good glycemic control maintained.",
  },
  {
    id: "ev-13",
    type: "medication",
    title: "Insulin Glargine",
    description: "Dosage adjusted based on glucose logs.",
    date: "2026-04-08T15:30:00Z",
    provider: "Dr. Priya Sharma",
    detail:
      "Increased to 18 units at bedtime. Continue monitoring fasting glucose. Target 80-130 mg/dL.",
  },
  {
    id: "ev-14",
    type: "visit",
    title: "Diabetes Management Consult",
    description: "Quarterly diabetes review.",
    date: "2026-04-05T11:00:00Z",
    provider: "Dr. Priya Sharma",
    detail:
      "Discussed lifestyle modifications. Patient compliant with diet and exercise plan. Renewed metformin prescription.",
  },
  {
    id: "ev-15",
    type: "vital",
    title: "Home BP Reading",
    description: "Patient-reported home blood pressure.",
    date: "2026-03-28T08:00:00Z",
    provider: "Patient (self)",
    detail: "BP 124/78 mmHg, HR 70 bpm. Taken in the morning after 5 minutes of rest.",
  },
  {
    id: "ev-16",
    type: "note",
    title: "Teleconsult Summary",
    description: "Remote consultation for medication review.",
    date: "2026-03-20T16:00:00Z",
    provider: "Dr. Priya Sharma",
    detail:
      "Patient tolerating current medications well. No new complaints. Advised to continue current regimen and schedule in-person visit in 2 months.",
  },
  {
    id: "ev-17",
    type: "lab",
    title: "Thyroid Function Test",
    description: "TSH, T3, T4 panel.",
    date: "2026-03-15T09:30:00Z",
    provider: "Lab Technician Ananya",
    detail: "TSH 2.5 mIU/L, Free T3 3.2 pg/mL, Free T4 1.2 ng/dL. All within normal range.",
  },
  {
    id: "ev-18",
    type: "visit",
    title: "Ophthalmology Screening",
    description: "Annual diabetic retinopathy screening.",
    date: "2026-03-10T10:30:00Z",
    provider: "Dr. Sneha Iyer",
    detail:
      "Fundus photography performed. No signs of diabetic retinopathy. Visual acuity 6/6 both eyes. Recommended annual follow-up.",
  },
  {
    id: "ev-19",
    type: "medication",
    title: "Amlodipine 5mg",
    description: "Hypertension medication refill.",
    date: "2026-02-28T11:00:00Z",
    provider: "Dr. Vikram Mehta",
    detail: "Continue once daily in the morning. Monitor BP weekly. Target <130/80 mmHg.",
  },
  {
    id: "ev-20",
    type: "vital",
    title: "Annual Vitals",
    description: "Comprehensive vitals during annual check.",
    date: "2026-02-15T09:00:00Z",
    provider: "Nurse Kavita Rao",
    detail: "Temp 98.6F, HR 74 bpm, RR 16, SpO2 99%, BP 130/82 mmHg, Weight 73 kg.",
  },
  {
    id: "ev-21",
    type: "lab",
    title: "Liver Function Test",
    description: "Baseline LFT before starting statin.",
    date: "2026-02-10T08:00:00Z",
    provider: "Lab Technician Ravi",
    detail: "ALT 28 U/L, AST 24 U/L, ALP 70 U/L, Bilirubin 0.8 mg/dL. All within normal limits.",
  },
  {
    id: "ev-22",
    type: "note",
    title: "Care Plan Update",
    description: "Updated diabetes care plan.",
    date: "2026-01-20T14:00:00Z",
    provider: "Dr. Priya Sharma",
    detail:
      "Patient goals reviewed. Target HbA1c <7%. Added weekly exercise goal of 150 minutes. Nutritionist referral provided.",
  },
  {
    id: "ev-23",
    type: "visit",
    title: "Flu Vaccination",
    description: "Annual influenza vaccination.",
    date: "2026-01-10T09:30:00Z",
    provider: "Nurse Ananya Desai",
    detail:
      "Quadrivalent influenza vaccine administered IM in deltoid. Observed for 15 minutes, no adverse reactions.",
  },
  {
    id: "ev-24",
    type: "medication",
    title: "Vitamin D3 60,000 IU",
    description: "Weekly supplement for deficiency.",
    date: "2025-12-15T10:00:00Z",
    provider: "Dr. Priya Sharma",
    detail:
      "Once weekly for 8 weeks, then recheck Vitamin D levels. Take after meals for better absorption.",
  },
  {
    id: "ev-25",
    type: "lab",
    title: "Vitamin D Level",
    description: "25-OH Vitamin D test.",
    date: "2025-12-10T08:30:00Z",
    provider: "Lab Technician Ananya",
    detail: "25-OH Vitamin D 18 ng/mL (deficient). Supplementation initiated. Recheck in 8 weeks.",
  },
  {
    id: "ev-26",
    type: "visit",
    title: "Emergency Visit",
    description: "Acute abdominal pain evaluation.",
    date: "2025-11-22T19:00:00Z",
    provider: "Dr. Arun Patel",
    detail:
      "Patient presented with acute right lower quadrant pain. Appendicitis ruled out with ultrasound. Diagnosed with gastroenteritis. Symptomatic treatment given.",
  },
  {
    id: "ev-27",
    type: "vital",
    title: "Emergency Vitals",
    description: "Vitals during ER visit.",
    date: "2025-11-22T19:15:00Z",
    provider: "Nurse Kavita Rao",
    detail:
      "Temp 100.2F, HR 96 bpm, RR 20, SpO2 97%, BP 138/88 mmHg. Mild tachycardia and low-grade fever.",
  },
  {
    id: "ev-28",
    type: "note",
    title: "Discharge Summary",
    description: "ER discharge instructions.",
    date: "2025-11-22T22:00:00Z",
    provider: "Dr. Arun Patel",
    detail:
      "Patient discharged in stable condition. Prescribed oral antibiotics and antipyretics. Return if symptoms worsen or fever persists beyond 48 hours.",
  },
  {
    id: "ev-29",
    type: "lab",
    title: "Urinalysis",
    description: "Routine urine analysis.",
    date: "2025-10-05T09:00:00Z",
    provider: "Lab Technician Ravi",
    detail: "pH 6.0, specific gravity 1.020, no glucose/protein/blood. Normal urinalysis.",
  },
  {
    id: "ev-30",
    type: "visit",
    title: "Dental Check-up",
    description: "Routine dental examination.",
    date: "2025-09-12T10:00:00Z",
    provider: "Dr. Ramesh Nair",
    detail:
      "No cavities detected. Mild gingivitis noted. Recommended improved flossing technique. Next visit in 6 months.",
  },
];

interface HealthTimelineProps {
  patientId?: string;
  runtime?: unknown;
}

export function HealthTimeline({ patientId: _patientId }: HealthTimelineProps) {
  const [zoom, setZoom] = useState<ZoomLevel>("year");
  const [selectedTypes, setSelectedTypes] = useState<Set<EventType>>(
    new Set(["visit", "lab", "medication", "note", "vital"]),
  );
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);

  const now = useMemo(() => new Date(), []);

  const filteredEvents = useMemo(() => {
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - ZOOM_DAYS[zoom]);

    return MOCK_EVENTS.filter((ev) => {
      const evDate = new Date(ev.date);
      const withinZoom = evDate >= cutoff;
      const typeMatch = selectedTypes.has(ev.type);
      return withinZoom && typeMatch;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [zoom, selectedTypes, now]);

  function toggleType(type: EventType) {
    setSelectedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        if (next.size > 1) next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  }

  // Group events by relative date label for visual grouping
  const grouped = useMemo(() => {
    const map = new Map<string, TimelineEvent[]>();
    for (const ev of filteredEvents) {
      const label = relativeDateLabel(ev.date);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(ev);
    }
    return map;
  }, [filteredEvents]);

  const allTypes: EventType[] = ["visit", "lab", "medication", "note", "vital"];

  return (
    <div className="flex flex-col gap-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200">
      {/* Controls */}
      <Card>
        <CardPanel className="p-4 flex flex-col gap-3">
          {/* Zoom filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Zoom:</span>
            {(Object.keys(ZOOM_LABELS) as ZoomLevel[]).map((z) => (
              <Button
                key={z}
                variant={zoom === z ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setZoom(z)}
              >
                {ZOOM_LABELS[z]}
              </Button>
            ))}
          </div>

          {/* Type chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Filter:</span>
            {allTypes.map((type) => {
              const meta = TYPE_META[type];
              const active = selectedTypes.has(type);
              return (
                <Button
                  key={type}
                  variant={active ? "default" : "outline"}
                  size="sm"
                  className={cn("h-7 text-xs gap-1.5", active && meta.colorClass)}
                  onClick={() => toggleType(type)}
                >
                  <meta.Icon className="size-3.5" />
                  {meta.label}
                </Button>
              );
            })}
          </div>

          <p className="text-xs text-muted-foreground">
            Showing {filteredEvents.length} event{filteredEvents.length !== 1 ? "s" : ""}
          </p>
        </CardPanel>
      </Card>

      {/* Timeline */}
      {filteredEvents.length === 0 ? (
        <Card>
          <CardPanel className="py-10 text-center">
            <p className="text-sm text-muted-foreground">No events match the selected filters.</p>
          </CardPanel>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {Array.from(grouped.entries()).map(([groupLabel, events]) => (
            <div key={groupLabel} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  {groupLabel}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatShortDate(events[0].date)}
                </span>
                <div className="flex-1 h-px bg-border" />
              </div>
              <div className="relative pl-4">
                {/* Vertical line */}
                <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />
                <div className="flex flex-col gap-3">
                  {events.map((ev) => {
                    const meta = TYPE_META[ev.type];
                    return (
                      <button
                        key={ev.id}
                        onClick={() => setSelectedEvent(ev)}
                        className={cn(
                          "relative flex items-start gap-3 text-left w-full rounded-3xl border p-3 transition-colors hover:bg-muted/40",
                          meta.borderClass,
                        )}
                      >
                        {/* Dot */}
                        <div
                          className={cn(
                            "relative z-10 mt-0.5 size-5 rounded-full flex items-center justify-center shrink-0",
                            meta.bgClass,
                          )}
                        >
                          <meta.Icon className={cn("size-3", meta.colorClass)} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-medium text-muted-foreground">{ev.title}</p>
                            <Badge variant={meta.badgeVariant} className="text-[10px] h-5 px-1.5">
                              {meta.label}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{ev.description}</p>
                          <p className="text-[11px] text-muted-foreground mt-1">
                            {formatDateTime(ev.date)}
                            {ev.provider ? ` · ${ev.provider}` : ""}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Drawer */}
      <Drawer
        position="right"
        open={selectedEvent != null}
        onOpenChange={(open: boolean) => {
          if (!open) setSelectedEvent(null);
        }}
      >
        <DrawerPopup showCloseButton className="w-full sm:max-w-md">
          {selectedEvent && (
            <>
              <DrawerHeader>
                <div className="flex items-center gap-2">
                  {(() => {
                    const meta = TYPE_META[selectedEvent.type];
                    return (
                      <div
                        className={cn(
                          "size-8 rounded-full flex items-center justify-center",
                          meta.bgClass,
                        )}
                      >
                        <meta.Icon className={cn("size-4", meta.colorClass)} />
                      </div>
                    );
                  })()}
                  <DrawerTitle>{selectedEvent.title}</DrawerTitle>
                </div>
                <DrawerDescription>
                  {selectedEvent.provider && (
                    <span className="block">Provider: {selectedEvent.provider}</span>
                  )}
                  <span className="block">{formatDateTime(selectedEvent.date)}</span>
                </DrawerDescription>
              </DrawerHeader>
              <DrawerPanel className="flex flex-col gap-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                    Description
                  </p>
                  <p className="text-sm text-muted-foreground">{selectedEvent.description}</p>
                </div>
                {selectedEvent.detail && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">
                      Details
                    </p>
                    <p className="text-sm leading-relaxed text-muted-foreground">{selectedEvent.detail}</p>
                  </div>
                )}
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant={TYPE_META[selectedEvent.type].badgeVariant}>
                    {TYPE_META[selectedEvent.type].label}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {relativeDateLabel(selectedEvent.date)}
                  </span>
                </div>
              </DrawerPanel>
            </>
          )}
        </DrawerPopup>
      </Drawer>
    </div>
  );
}
