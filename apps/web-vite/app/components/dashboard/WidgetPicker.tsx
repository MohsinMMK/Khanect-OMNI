import { useId, useMemo, useState } from "react";
import {
  Button,
  Drawer,
  DrawerDescription,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Label,
  Switch,
} from "@khanect/ui";
import { WIDGET_REGISTRY, type WidgetDef } from "./widgets/registry";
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

        <DrawerPanel className="flex flex-col gap-4">
          <InputGroup>
            <InputGroupInput
              type="search"
              aria-label="Search widgets"
              placeholder="Search widgets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <InputGroupAddon>
              <SearchIcon aria-hidden="true" />
            </InputGroupAddon>
          </InputGroup>

          {filteredWidgets.length === 0 ? (
            <Empty className="py-8 md:py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchIcon aria-hidden="true" />
                </EmptyMedia>
                <EmptyDescription>No widgets match "{search}".</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button size="sm" variant="outline" onClick={() => setSearch("")}>
                  Clear search
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredWidgets.map((widget) => (
                <WidgetToggle
                  key={widget.id}
                  widget={widget}
                  checked={visibleWidgets.includes(widget.id)}
                  disabled={visibleWidgets.includes(widget.id) && !canRemove}
                  onToggle={() => onToggleWidget(widget.id)}
                />
              ))}
            </div>
          )}
        </DrawerPanel>
      </DrawerPopup>
    </Drawer>
  );
}

/** One widget as a coss switch card (p-switch-4): the whole row is the switch's label. */
function WidgetToggle({
  widget,
  checked,
  disabled,
  onToggle,
}: {
  widget: WidgetDef;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const id = useId();
  const Icon = widget.icon;
  return (
    <Label
      htmlFor={id}
      className="flex items-center justify-between gap-4 rounded-lg border p-3 hover:bg-accent/50 has-data-checked:border-primary/48 has-data-checked:bg-accent/50"
    >
      <span className="flex min-w-0 items-center gap-3">
        <Icon aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
        <span className="flex min-w-0 flex-col gap-1">
          <span className="text-sm font-medium">{widget.title}</span>
          <span className="text-xs text-muted-foreground">
            {widget.defaultSize.w} × {widget.defaultSize.h}
          </span>
        </span>
      </span>
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onToggle}
        disabled={disabled}
        aria-label={`Show ${widget.title}`}
      />
    </Label>
  );
}
