import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Outlet } from '@tanstack/react-router';
import { PlatformSidebar } from './PlatformSidebar';
export function PlatformShell() {
    return (_jsxs("div", { className: "flex min-h-svh w-full", children: [_jsx(PlatformSidebar, {}), _jsx("div", { className: "flex-1 flex flex-col min-w-0 bg-background", children: _jsx(Outlet, {}) })] }));
}
