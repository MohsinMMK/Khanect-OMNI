import { PencilSimple, Check, ArrowCounterClockwise, Plus } from "@/components/icons/hugeicons";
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
            <Check data-icon="inline-end" />
            Done
          </>
        ) : (
          <>
            <PencilSimple data-icon="inline-end" />
            Edit layout
          </>
        )}
      </Button>

      {isEditing && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenPicker}
          className="gap-1.5"
        >
          <Plus data-icon="inline-start" />
          Add widget
        </Button>
      )}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onReset}
        className="gap-1.5 text-muted-foreground hover:text-foreground"
      >
        <ArrowCounterClockwise data-icon="inline-start" />
        Reset layout
      </Button>
    </div>
  );
}
