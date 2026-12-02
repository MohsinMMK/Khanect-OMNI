import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, ChevronDownIcon, MenuIcon } from "lucide-react";
import {
  Button,
  cn,
  Drawer,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
  Menu,
  MenuLinkItem,
  MenuPopup,
  MenuTrigger,
} from "@khanect/ui";
import { KhanectLogo } from "@/components/brand/KhanectLogo";

export const PRODUCT_NAV_GROUPS = [
  {
    label: "Platform",
    href: "/website/platform",
    items: ["Command center", "Clinical workflows", "Hospital network"],
  },
  {
    label: "Solutions",
    href: "/website/solutions",
    items: ["Operations", "Care teams", "Finance"],
  },
  {
    label: "Roles",
    href: "/website/roles",
    items: ["Administrators", "Providers", "Facilities"],
  },
  {
    label: "Security",
    href: "/website/security",
    items: ["DPDP 2023", "RLS isolation", "India residency"],
  },
] as const;

/**
 * Website header: coss Menus of links on desktop (`p-menu-5`), a left Drawer on mobile (`p-drawer-11`).
 * The drawer's links stay links (a `DrawerClose` render would announce them as buttons) and
 * close the controlled drawer on click.
 */
export function WebsiteNav({ className }: { className?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b bg-background/95 backdrop-blur",
        className,
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <KhanectLogo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Website navigation">
          {PRODUCT_NAV_GROUPS.map((group) => (
            <Menu key={group.label}>
              <MenuTrigger openOnHover render={<Button variant="ghost" />}>
                {group.label}
                <ChevronDownIcon className="text-muted-foreground" />
              </MenuTrigger>
              <MenuPopup align="start" className="min-w-56">
                {group.items.map((item) => (
                  <MenuLinkItem key={item} render={<Link to={group.href} />}>
                    {item}
                  </MenuLinkItem>
                ))}
              </MenuPopup>
            </Menu>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="ghost" render={<Link to="/login" />}>
            Sign in
          </Button>
          <Button render={<Link to="/request-demo" />}>
            Request demo
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>

        <Drawer position="left" open={menuOpen} onOpenChange={setMenuOpen}>
          <DrawerTrigger
            render={
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open menu" />
            }
          >
            <MenuIcon />
          </DrawerTrigger>
          <DrawerPopup showCloseButton variant="straight">
            <DrawerHeader>
              <DrawerTitle>Menu</DrawerTitle>
            </DrawerHeader>
            <DrawerPanel>
              <nav
                className="-mx-[calc(--spacing(3)-1px)] flex flex-col gap-0.5"
                aria-label="Mobile website navigation"
              >
                {PRODUCT_NAV_GROUPS.map((group) => (
                  <Button
                    key={group.label}
                    className="justify-start"
                    variant="ghost"
                    render={<Link to={group.href} onClick={closeMenu} />}
                  >
                    {group.label}
                  </Button>
                ))}
              </nav>
            </DrawerPanel>
            <DrawerFooter>
              <Button render={<Link to="/request-demo" onClick={closeMenu} />}>
                Request demo
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button variant="outline" render={<Link to="/login" onClick={closeMenu} />}>
                Sign in
              </Button>
            </DrawerFooter>
          </DrawerPopup>
        </Drawer>
      </div>
    </header>
  );
}
