import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useRouterState } from '@tanstack/react-router';
import { cn } from '@khanect/ui/lib/utils';
import { fulfillmentSidebarConfig } from './fulfillment-sidebar-config';
function isRouteActive(to, currentPath, match) {
    if (match === 'exact') {
        return currentPath === to;
    }
    if (match === 'root-or-exact') {
        return currentPath === to || currentPath === '/';
    }
    // prefix match (default)
    return currentPath === to || currentPath.startsWith(to + '/');
}
function SidebarNavLink({ item, currentPath }) {
    const isActive = isRouteActive(item.to, currentPath, item.match ?? 'prefix');
    const Icon = isActive ? item.activeIcon : item.icon;
    return (_jsxs(Link, { to: item.to, activeProps: { className: 'bg-primary/10 text-primary font-medium' }, inactiveProps: { className: 'text-sidebar-foreground/80 hover:text-sidebar-foreground' }, className: cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors', isActive && 'bg-primary/10 text-primary font-medium'), children: [_jsx(Icon, { weight: isActive ? 'fill' : 'regular', className: "h-4 w-4 shrink-0" }), _jsx("span", { className: "truncate", children: item.label })] }));
}
export function FulfillmentSidebar() {
    const routerState = useRouterState();
    const currentPath = routerState.location.pathname;
    return (_jsxs("aside", { className: "w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col", children: [_jsxs("div", { className: "flex items-center gap-2 p-4 border-b border-sidebar-border", children: [_jsx("div", { className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold", children: "K" }), _jsx("span", { className: "font-semibold text-sidebar-foreground", children: "Khanect" })] }), _jsx("nav", { className: "flex-1 overflow-auto p-2", children: fulfillmentSidebarConfig.groups.map((group) => (_jsxs("div", { className: "mb-4", children: [_jsx("h3", { className: "mb-2 px-3 text-xs font-medium text-sidebar-foreground/60", children: group.label }), _jsx("ul", { className: "space-y-1", children: group.items.map((item) => (_jsx("li", { children: _jsx(SidebarNavLink, { item: item, currentPath: currentPath }) }, item.to))) })] }, group.label))) }), _jsx("div", { className: "p-2 border-t border-sidebar-border", children: _jsxs("div", { className: "flex items-center gap-2 rounded-lg border border-sidebar-border bg-sidebar-accent/75 p-2", children: [_jsx("span", { className: "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/30 text-xs font-medium", children: fulfillmentSidebarConfig.account.initialsFallback }), _jsx("span", { className: "text-sm font-medium truncate", children: "My Account" })] }) })] }));
}
