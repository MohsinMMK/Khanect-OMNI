import {
  Switch,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@khanect/ui";
import { WIDGET_REGISTRY } from "./widgets/registry";

interface WidgetPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visibleWidgets: string[];
  onToggleWidget: (widgetId: string) => void;
}

export function WidgetPicker({
  open,
  onOpenChange,
  visibleWidgets,
  onToggleWidget,
}: WidgetPickerProps) {
  const canRemove = visibleWidgets.length > 1;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full data-[side=right]:sm:max-w-[360px]">
        <SheetHeader className="space-y-2">
          <SheetTitle>Add widgets</SheetTitle>
          <SheetDescription>
            Show or hide dashboard widgets. Drag them on the grid to rearrange.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-3">
          {WIDGET_REGISTRY.map((widget) => {
            const isVisible = visibleWidgets.includes(widget.id);
            const Icon = widget.icon;
            return (
              <div
                key={widget.id}
                className="flex items-center justify-between gap-4 rounded-lg border border-border/50 p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-md bg-muted">
                    <Icon className="size-5 text-muted-foreground" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium">{widget.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {widget.defaultSize.w} × {widget.defaultSize.h}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={isVisible}
                  onCheckedChange={() => onToggleWidget(widget.id)}
                  disabled={isVisible && !canRemove}
                  aria-label={`Show ${widget.title}`}
                />
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
