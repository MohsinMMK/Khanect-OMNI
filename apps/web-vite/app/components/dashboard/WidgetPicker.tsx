import { useState, useMemo } from "react";
import {
  Switch,
  Drawer,
  DrawerPopup,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerPanel,
  Input,
} from "@khanect/ui";
import { WIDGET_REGISTRY } from "./widgets/registry";
import { SearchIcon } from "lucide-react";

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
  const [search, setSearch] = useState("");

  const filteredWidgets = useMemo(() => {
    if (!search.trim()) return WIDGET_REGISTRY;
    const q = search.toLowerCase();
    return WIDGET_REGISTRY.filter((w) => w.title.toLowerCase().includes(q));
  }, [search]);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} position="right">
      <DrawerPopup showCloseButton className="w-full sm:max-w-[360px]">
        <DrawerHeader>
          <DrawerTitle>Add widgets</DrawerTitle>
          <DrawerDescription>
            Show or hide dashboard widgets. Drag them on the grid to rearrange.
          </DrawerDescription>
        </DrawerHeader>

        <DrawerPanel>
          <div className="flex items-center gap-2">
            <SearchIcon className="size-4 text-muted-foreground shrink-0" />
            <Input
              placeholder="Search widgets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9"
            />
          </div>

          <div className="mt-4 flex flex-col gap-3">
            {filteredWidgets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-sm text-muted-foreground">
                <SearchIcon className="size-5 mb-2" />
                <p className="text-muted-foreground">No widgets match "{search}".</p>
                <button className="text-primary hover:underline" onClick={() => setSearch("")}>
                  Clear search
                </button>
              </div>
            ) : (
              filteredWidgets.map((widget) => {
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
                      <div className="flex flex-col gap-0.5">
                        <p className="text-sm font-medium text-muted-foreground">{widget.title}</p>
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
              })
            )}
          </div>
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}
