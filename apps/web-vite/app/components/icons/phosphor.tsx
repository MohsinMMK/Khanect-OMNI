import type { ComponentProps, ComponentType, ReactElement } from "react";
import {
  CalendarCheck as CalendarCheckIcon,
  EyeSlash as EyeSlashIcon,
  WarningCircle as WarningCircleIcon,
} from "@phosphor-icons/react";

export interface IconProps {
  size?: number | string;
  weight?: "thin" | "light" | "regular" | "bold" | "fill" | "duotone";
  className?: string;
  color?: string;
}

type IconComponent = (props: IconProps) => ReactElement;

function createIcon(Icon: ComponentType<IconProps>): IconComponent {
  return function CompatIcon({ ...props }: IconProps) {
    return <Icon {...props} />;
  };
}

export const CalendarCheck = createIcon(CalendarCheckIcon);
export const EyeSlash = createIcon(EyeSlashIcon);
export const WarningCircle = createIcon(WarningCircleIcon);

export type PhosphorCompatibilityIcon = IconComponent;
export type PhosphorCompatibilityProps = ComponentProps<typeof CalendarCheck>;
