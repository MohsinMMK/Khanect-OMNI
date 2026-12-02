import * as React from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { type ScheduleEvent, scheduleWindowQueryOptions } from "@khanect/data-layer";
import {
  Alert,
  AlertDescription,
  Badge,
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  Frame,
  FrameDescription,
  FramePanel,
} from "@khanect/ui";
import { CalendarDaysIcon, CircleAlertIcon, ClockIcon } from "lucide-react";
import { createWebRuntime } from "../../lib/data-layer/runtime";
import { PageHeader, PageSurface } from "../shell/page-kit";
import { CalendarNav } from "./CalendarNav";
import { ScheduleCalendar } from "./ScheduleCalendar";
import {
  IST_TIME_ZONE,
  STATUS_META,
  formatIstTime,
  istToday,
  scheduleItems,
  weekWindow,
} from "./schedule-utils";

const webRuntime = createWebRuntime();

const titleOf = (event: ScheduleEvent) => event.reason || "Appointment";

interface WeekSchedulePageProps {
  title: string;
  description: string;
}

/**
 * A read-only week of the tenant's schedule on kloq (facilities and fulfillment). It opens on the
 * IST week of today; the query window follows the week shown, and route loaders prefetch
 * `weekWindow(istToday())` for the first render.
 */
export function WeekSchedulePage({ title, description }: WeekSchedulePageProps) {
  const [anchor, setAnchor] = React.useState(istToday);
  const [openId, setOpenId] = React.useState<string | null>(null);
  // A new week suspends on its query; the transition keeps the current week on screen meanwhile.
  const [, startTransition] = React.useTransition();
  const changeWeek = React.useCallback((next: Date) => {
    startTransition(() => setAnchor(next));
  }, []);

  const { data } = useSuspenseQuery(scheduleWindowQueryOptions(webRuntime, weekWindow(anchor)));
  const items = React.useMemo(() => scheduleItems(data.events, titleOf), [data.events]);
  const openEvent = data.events.find((event) => event.id === openId) ?? null;

  return (
    <PageSurface>
      <PageHeader title={title} description={description} />

      {data.warning ? (
        <Alert>
          <CircleAlertIcon />
          <AlertDescription>{data.warning}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <CalendarNav unit="week" date={anchor} onDateChange={changeWeek} />
        <span className="text-sm text-muted-foreground">
          {data.events.length} {data.events.length === 1 ? "event" : "events"}
        </span>
      </div>

      {items.length ? (
        <div className="h-[40rem]">
          <ScheduleCalendar
            items={items}
            view="week"
            date={anchor}
            onOpenItem={setOpenId}
            onDateChange={changeWeek}
          />
        </div>
      ) : (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarDaysIcon />
            </EmptyMedia>
            <EmptyTitle>Nothing scheduled this week</EmptyTitle>
            <EmptyDescription>Use the week controls to look at another week.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}

      <ScheduleItemDrawer event={openEvent} onClose={() => setOpenId(null)} />
    </PageSurface>
  );
}

/** What these surfaces may show of an item: its time, status and reason. Nothing here edits. */
function ScheduleItemDrawer({ event, onClose }: { event: ScheduleEvent | null; onClose: () => void }) {
  const start = event ? new Date(event.scheduledAt) : null;
  const end = event && start ? new Date(start.getTime() + event.durationMinutes * 60_000) : null;
  const meta = event ? STATUS_META[event.status] : null;

  return (
    <Drawer open={Boolean(event)} onOpenChange={(open) => !open && onClose()} position="right">
      <DrawerPopup showCloseButton className="w-full sm:max-w-sm">
        {event && start && end && meta ? (
          <>
            <DrawerHeader>
              <DrawerTitle>{titleOf(event)}</DrawerTitle>
              <DrawerDescription>
                {start.toLocaleDateString("en-IN", {
                  timeZone: IST_TIME_ZONE,
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </DrawerDescription>
            </DrawerHeader>
            <DrawerPanel>
              <Frame>
                <FramePanel className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm tabular-nums text-foreground">
                    <ClockIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                    {formatIstTime(start)} – {formatIstTime(end)}
                  </span>
                  <Badge variant={meta.badge}>{meta.label}</Badge>
                </FramePanel>
                <FramePanel>
                  <FrameDescription>{event.reason || "No reason recorded"}</FrameDescription>
                </FramePanel>
              </Frame>
            </DrawerPanel>
          </>
        ) : (
          <DrawerHeader>
            <DrawerTitle className="sr-only">No item selected</DrawerTitle>
          </DrawerHeader>
        )}
      </DrawerPopup>
    </Drawer>
  );
}
