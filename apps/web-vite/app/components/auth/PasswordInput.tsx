import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";
import {
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@khanect/ui";

type PasswordInputProps = Omit<ComponentProps<typeof InputGroupInput>, "type">;

/**
 * Password field with a show/hide toggle: the coss `p-input-9` particle.
 *
 * coss InputGroup styles an input that merely *has* `aria-invalid` (`has-[input[aria-invalid]]`),
 * so `aria-invalid={false}` would paint a valid field red; a false value is dropped here.
 */
export function PasswordInput({ "aria-invalid": ariaInvalid, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const label = visible ? "Hide password" : "Show password";
  const invalid = ariaInvalid === true || ariaInvalid === "true" ? true : undefined;

  return (
    <InputGroup>
      <InputGroupInput {...props} aria-invalid={invalid} type={visible ? "text" : "password"} />
      <InputGroupAddon align="inline-end">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                aria-label={label}
                aria-pressed={visible}
                onClick={() => setVisible((value) => !value)}
                size="icon-xs"
                variant="ghost"
              />
            }
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </TooltipTrigger>
          <TooltipPopup>{label}</TooltipPopup>
        </Tooltip>
      </InputGroupAddon>
    </InputGroup>
  );
}
