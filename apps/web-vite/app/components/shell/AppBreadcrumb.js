import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useRouterState, useNavigate } from '@tanstack/react-router';
import { CaretDown } from '@phosphor-icons/react';
import { cn } from '@khanect/ui/lib/utils';
import { PERSONA_CONFIG, getPageLabel } from './route-labels';
export function AppBreadcrumb({ currentPersona }) {
    const navigate = useNavigate();
    const routerState = useRouterState();
    const currentRoute = routerState.matches[routerState.matches.length - 1];
    const routeId = currentRoute?.routeId || '';
    const pageLabel = getPageLabel(routeId);
    return (_jsx("nav", { "aria-label": "breadcrumb", className: "text-sidebar-foreground/80", children: _jsxs("ol", { className: "flex items-center gap-2 text-sm", children: [_jsx("li", { children: _jsx(Link, { to: "/", className: "hover:text-sidebar-foreground transition-colors", children: "Home" }) }), _jsx("li", { "aria-hidden": "true", children: _jsx("span", { className: "block h-1.5 w-1.5 rounded-full bg-sidebar-foreground/35" }) }), _jsx("li", { children: _jsxs("div", { className: "relative group", children: [_jsxs("button", { type: "button", className: "flex items-center gap-1 text-sidebar-foreground/90 transition-colors hover:text-sidebar-foreground", children: [PERSONA_CONFIG[currentPersona]?.label || 'Admin', _jsx(CaretDown, { className: "h-3.5 w-3.5" })] }), _jsx("div", { className: "absolute left-0 top-full mt-1 hidden group-hover:block z-50 min-w-[160px] rounded-md border border-sidebar-border bg-sidebar p-1 shadow-lg", children: Object.entries(PERSONA_CONFIG).map(([key, cfg]) => (_jsx("button", { type: "button", onClick: () => navigate({ to: cfg.defaultPath }), className: cn('w-full text-left px-2 py-1.5 text-sm rounded-sm transition-colors', key === currentPersona
                                        ? 'text-foreground bg-accent/20'
                                        : 'text-sidebar-foreground hover:bg-sidebar-accent'), children: cfg.label }, key))) })] }) }), _jsx("li", { "aria-hidden": "true", children: _jsx("span", { className: "block h-1.5 w-1.5 rounded-full bg-sidebar-foreground/35" }) }), _jsx("li", { children: _jsx("span", { className: "text-foreground font-medium", children: pageLabel }) })] }) }));
}
