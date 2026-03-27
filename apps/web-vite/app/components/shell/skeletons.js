import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { cn } from "@khanect/ui/lib/utils";
/**
 * Skeleton components for pending states during route transitions.
 * All skeletons use animate-pulse with motion-reduce:animate-none for accessibility.
 */
// Full-page skeleton for _authenticated.tsx pending state
export function AuthenticatedSkeleton() {
    return (_jsxs("div", { className: "flex min-h-svh w-full animate-pulse motion-reduce:animate-none", children: [_jsx("div", { className: "w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border" }), _jsxs("div", { className: "flex-1 flex flex-col", children: [_jsx("div", { className: "h-12 bg-sidebar/80 border-b border-sidebar-border" }), _jsxs("div", { className: "p-4 pr-16 flex flex-col gap-4", children: [_jsx(Skeleton, { className: "h-8 w-48" }), _jsx(Skeleton, { className: "h-4 w-full" }), _jsx(Skeleton, { className: "h-4 w-3/4" }), _jsxs("div", { className: "grid grid-cols-3 gap-4 mt-4", children: [_jsx(Skeleton, { className: "h-32 rounded-2xl" }), _jsx(Skeleton, { className: "h-32 rounded-2xl" }), _jsx(Skeleton, { className: "h-32 rounded-2xl" })] })] })] })] }));
}
export function RoleLayoutSkeleton({ persona: _persona }) {
    return (_jsxs("div", { className: "flex min-h-svh w-full", children: [_jsx("div", { className: "w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border" }), _jsxs("div", { className: "flex-1 flex flex-col", children: [_jsx("div", { className: "h-12 bg-sidebar/80 border-b border-sidebar-border" }), _jsxs("div", { className: "p-4 pr-16 flex flex-col gap-4 animate-pulse motion-reduce:animate-none", children: [_jsx(Skeleton, { className: "h-8 w-48" }), _jsx(Skeleton, { className: "h-4 w-full" }), _jsx(Skeleton, { className: "h-4 w-3/4" }), _jsxs("div", { className: "grid grid-cols-3 gap-4 mt-4", children: [_jsx(Skeleton, { className: "h-32 rounded-2xl" }), _jsx(Skeleton, { className: "h-32 rounded-2xl" }), _jsx(Skeleton, { className: "h-32 rounded-2xl" })] })] })] })] }));
}
// Platform shell skeleton
export function PlatformSkeleton() {
    return (_jsxs("div", { className: "flex min-h-svh w-full", children: [_jsx("div", { className: "w-[200px] shrink-0 bg-sidebar border-r border-sidebar-border" }), _jsxs("div", { className: "flex-1 p-6 animate-pulse motion-reduce:animate-none", children: [_jsx(Skeleton, { className: "h-8 w-48" }), _jsx(Skeleton, { className: "h-4 w-full mt-4" }), _jsx(Skeleton, { className: "h-64 rounded-2xl mt-4" })] })] }));
}
// Auth layout skeleton
export function AuthSkeleton() {
    return (_jsx("div", { className: "min-h-svh flex items-center justify-center bg-background p-4 animate-pulse motion-reduce:animate-none", children: _jsx(Skeleton, { className: "h-96 w-full max-w-sm rounded-3xl" }) }));
}
// Individual skeleton component
function Skeleton({ className, ...props }) {
    return (_jsx("div", { className: cn("bg-muted rounded-md", className), ...props }));
}
export { Skeleton };
