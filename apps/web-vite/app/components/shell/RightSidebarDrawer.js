import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { createContext, useContext, useState } from 'react';
import { Calendar } from '@phosphor-icons/react';
import { cn } from '@khanect/ui/lib/utils';
const RightSidebarDrawerContext = createContext(null);
export function RightSidebarDrawerProvider({ children }) {
    const [state, setState] = useState({
        isOpen: false,
        panel: 'calendar',
    });
    const openCalendar = () => {
        setState({ isOpen: true, panel: 'calendar' });
    };
    const toggleCalendar = () => {
        setState((current) => ({
            ...current,
            isOpen: !current.isOpen,
            panel: 'calendar',
        }));
    };
    const closeDrawer = () => {
        setState((current) => ({ ...current, isOpen: false }));
    };
    return (_jsx(RightSidebarDrawerContext.Provider, { value: {
            state,
            openCalendar,
            toggleCalendar,
            closeDrawer,
        }, children: children }));
}
export function useRightSidebarDrawer() {
    const context = useContext(RightSidebarDrawerContext);
    if (!context) {
        throw new Error('useRightSidebarDrawer must be used within RightSidebarDrawerProvider');
    }
    return context;
}
export function RightSidebarDrawer({ persona }) {
    const { state, toggleCalendar } = useRightSidebarDrawer();
    const isCalendarActive = state.isOpen && state.panel === 'calendar';
    return (_jsxs(_Fragment, { children: [_jsx("div", { className: cn('fixed right-0 top-12 bottom-0 z-50', 'w-12', 'bg-background/80 backdrop-blur-sm', 'border-l border-border/50', 'flex flex-col items-center gap-3 pt-4'), children: _jsx("button", { type: "button", onClick: toggleCalendar, "aria-pressed": isCalendarActive, className: cn('flex items-center justify-center', 'h-8 w-8 rounded-md', 'transition-colors', isCalendarActive
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'), title: isCalendarActive ? 'Close calendar' : 'Open calendar', children: _jsx(Calendar, { className: "h-4 w-4" }) }) }), _jsx("div", { className: cn('fixed top-20 bottom-4 z-40', 'w-[480px] overflow-hidden rounded-xl border bg-background shadow-2xl', 'transition-all duration-200 ease-in-out', state.isOpen ? 'right-14 visible opacity-100' : 'right-12 invisible opacity-0'), children: _jsx("div", { className: "h-full w-full p-4", children: _jsxs("div", { className: "flex flex-col h-full", children: [_jsx("h3", { className: "text-sm font-medium mb-4", children: "Calendar" }), _jsxs("p", { className: "text-sm text-muted-foreground", children: ["Calendar content will be populated here based on the persona: ", persona] })] }) }) })] }));
}
