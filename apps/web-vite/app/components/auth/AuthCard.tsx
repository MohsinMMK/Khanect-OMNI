import type { ReactNode } from "react";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardPanel,
  CardTitle,
  cn,
} from "@khanect/ui";

/**
 * The coss auth card: `p-card-3` (header and footer set off by borders) with the `p-card-2`
 * header action. The title is the page's `h1`, set per the Cal Sans guide (Bold 24px).
 */
export function AuthCard({
  title,
  description,
  action,
  footer,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** A small link beside the title, such as "Sign up" (the `p-card-2` pattern). */
  action?: ReactNode;
  /** Fine print under a border, such as a security note or the way back to sign-in. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("w-full max-w-md", className)}>
      <CardHeader className="border-b">
        <CardTitle render={<h1 />} className="text-2xl font-bold leading-tight">
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardPanel>{children}</CardPanel>
      {footer ? (
        <CardFooter className="border-t text-muted-foreground text-xs">{footer}</CardFooter>
      ) : null}
    </Card>
  );
}
