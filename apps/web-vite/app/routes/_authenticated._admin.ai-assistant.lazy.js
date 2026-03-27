import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
export const Route = createLazyFileRoute('/_authenticated/_admin/ai-assistant')({
    component: AIAssistantPage,
});
function AIAssistantPage() {
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello! I\'m your AI assistant. How can I help you today?' },
    ]);
    const [input, setInput] = useState('');
    const handleSend = () => {
        if (!input.trim())
            return;
        setMessages((prev) => [...prev, { role: 'user', content: input }]);
        setInput('');
        // Simulate AI response
        setTimeout(() => {
            setMessages((prev) => [
                ...prev,
                { role: 'assistant', content: 'This is a placeholder response. AI integration will be implemented in a future phase.' },
            ]);
        }, 1000);
    };
    return (_jsxs("div", { className: "p-6 space-y-6 h-[calc(100vh-4rem)] flex flex-col", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "AI Assistant" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Ask questions and get help from the AI assistant" })] }), _jsxs("div", { className: "flex-1 rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col", children: [_jsx("div", { className: "flex-1 overflow-y-auto p-4 space-y-4", children: messages.map((message, index) => (_jsx("div", { className: `flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`, children: _jsx("div", { className: `max-w-[80%] rounded-lg px-4 py-2 ${message.role === 'user'
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted'}`, children: _jsx("p", { className: "text-sm", children: message.content }) }) }, index))) }), _jsxs("div", { className: "border-t p-4 flex gap-2", children: [_jsx("input", { type: "text", value: input, onChange: (e) => setInput(e.target.value), onKeyDown: (e) => e.key === 'Enter' && handleSend(), placeholder: "Type your message...", className: "flex-1 rounded-lg border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" }), _jsx("button", { onClick: handleSend, className: "rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90", children: "Send" })] })] })] }));
}
