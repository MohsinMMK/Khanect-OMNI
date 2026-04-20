import { PencilSimple, Check, ArrowCounterClockwise, Plus } from "@phosphor-icons/react";
import { Button } from "@khanect/ui";

interface EditModeToolbarProps {
  isEditing: boolean;
  onToggleEdit: () => void;
  onReset: () => void;
  onOpenPicker: () => void;
}

export function EditModeToolbar({
  isEditing,
  onToggleEdit,
  onReset,
  onOpenPicker,
}: EditModeToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant={isEditing ? "default" : "outline"}
        size="sm"
        onClick={onToggleEdit}
        className="gap-1.5"
      >
        {isEditing ? (
          <>
            <Check className="size-4" />
            Done
          </>
        ) : (
          <>
            <PencilSimple className="size-4" />
            Edit layout
          </>
        )}
      </Button>

      {isEditing && (
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenPicker}
            className="gap-1.5"
          >
            <Plus className="size-4" />
            Add widget
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <ArrowCounterClockwise className="size-4" />
            Reset to default
          </Button>
        </>
      )}
    </div>
  );
}
