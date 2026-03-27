import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet, useRouterState } from '@tanstack/react-router';
import { cn } from '@khanect/ui/lib/utils';
import { AdminSidebar } from './AdminSidebar';
import { ProviderSidebar } from './ProviderSidebar';
import { FacilitiesSidebar } from './FacilitiesSidebar';
import { FulfillmentSidebar } from './FulfillmentSidebar';
import { TopNavBar } from './TopNavBar';
import { RightSidebarDrawer, RightSidebarDrawerProvider } from './RightSidebarDrawer';
export function AppShell({ persona }) {
    const SidebarComponent = {
        admin: AdminSidebar,
        provider: ProviderSidebar,
        facilities: FacilitiesSidebar,
        fulfillment: FulfillmentSidebar,
    }[persona];
    const showRightDrawer = persona === 'admin' || persona === 'provider';
    // Detect schedule routes using pathname
    const routerState = useRouterState();
    const pathname = routerState.location.pathname;
    const isScheduleRoute = pathname.startsWith('/schedule') || pathname.startsWith('/provider/schedule');
    return (_jsx(RightSidebarDrawerProvider, { children: _jsxs("div", { className: "flex min-h-svh w-full", children: [_jsx(SidebarComponent, {}), _jsxs("div", { className: "flex-1 flex flex-col min-w-0", children: [_jsx(TopNavBar, { persona: persona }), _jsxs("div", { className: "flex flex-1 min-w-0 overflow-hidden p-4 pr-16", children: [_jsx("main", { className: cn('flex-1 min-w-0', isScheduleRoute ? 'overflow-hidden' : 'overflow-y-auto'), children: _jsx("div", { className: "p-0", children: _jsx(Outlet, {}) }) }), showRightDrawer && _jsx(RightSidebarDrawer, { persona: persona })] })] })] }) }));
}
