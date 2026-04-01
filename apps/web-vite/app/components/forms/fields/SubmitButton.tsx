import { useFormContext } from "../form-hook";
import { CircleNotch } from "@phosphor-icons/react";

interface Props {
  label: string;
  loadingLabel?: string;
}

export function SubmitButton({ label, loadingLabel }: Props) {
  const form = useFormContext();
  return (
    <form.Subscribe
      selector={(state) => ({
        isSubmitting: state.isSubmitting,
        canSubmit: state.canSubmit,
      })}
    >
      {({ isSubmitting, canSubmit }) => (
        <button
          type="submit"
          disabled={!canSubmit || isSubmitting}
          className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 w-full"
        >
          {isSubmitting ? (
            <>
              <CircleNotch className="animate-spin" size={16} />
              {loadingLabel ?? "Saving..."}
            </>
          ) : (
            label
          )}
        </button>
      )}
    </form.Subscribe>
  );
}
