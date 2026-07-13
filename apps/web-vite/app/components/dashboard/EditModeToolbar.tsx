import { PencilSimple, Check, ArrowCounterClockwise, Plus } from "@/components/icons/hugeicons";
import {
  Button,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@khanect/ui";

interface EditModeToolbarProps {
  isEditing: boolean;
  onToggleEdit: () => void;
  onReset: () => void;
  onOpenPicker: () => void;
}

/** Closed-label / aria-label copy (matches prior visible button text). */
export const EDIT_LAYOUT_LABEL = "Edit layout";
/** While editing — matches prior "Done" control (not a new "Finish editing" action). */
export const DONE_EDITING_LABEL = "Done";
export const RESET_LAYOUT_LABEL = "Reset layout";

export function EditModeToolbar({
  isEditing,
  onToggleEdit,
  onReset,
  onOpenPicker,
}: EditModeToolbarProps) {
  const editActionLabel = isEditing ? DONE_EDITING_LABEL : EDIT_LAYOUT_LABEL;

  return (
    <TooltipProvider delay={200}>
      <div className="flex flex-wrap items-center gap-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant={isEditing ? "default" : "outline"}
                size="icon-sm"
                onClick={onToggleEdit}
                aria-label={editActionLabel}
                aria-pressed={isEditing}
              >
                {isEditing ? (
                  <Check aria-hidden="true" />
                ) : (
                  <PencilSimple aria-hidden="true" />
                )}
              </Button>
            }
          />
          {/* Prefer top: toolbar sits high in the page; bottom often has no room at 390. */}
          <TooltipContent side="top">{editActionLabel}</TooltipContent>
        </Tooltip>

        {isEditing && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenPicker}
            className="gap-1.5"
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            Add widget
          </Button>
        )}

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={onReset}
                aria-label={RESET_LAYOUT_LABEL}
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowCounterClockwise aria-hidden="true" />
              </Button>
            }
          />
          <TooltipContent side="top">{RESET_LAYOUT_LABEL}</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
