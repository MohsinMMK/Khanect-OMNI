import { useFormContext } from "../form-hook";
import { LoaderCircleIcon } from "lucide-react";
import { Button } from "@khanect/ui";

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
        <Button type="submit" disabled={!canSubmit || isSubmitting} size="lg" className="w-full">
          {isSubmitting ? (
            <>
              <LoaderCircleIcon data-icon="inline-start" />
              {loadingLabel ?? "Saving..."}
            </>
          ) : (
            label
          )}
        </Button>
      )}
    </form.Subscribe>
  );
}
