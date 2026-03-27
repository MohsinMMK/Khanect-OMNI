import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { createFileRoute, useParams } from '@tanstack/react-router';
import { Link } from '@tanstack/react-router';
import { ShieldCheck, CheckCircle, XCircle } from '@phosphor-icons/react';
import { useState } from 'react';
export const Route = createFileRoute('/_auth/consent/$id')({
    component: ConsentPage,
});
function ConsentPage() {
    const { id } = useParams({ from: '/_auth/consent/$id' });
    const [consentState, setConsentState] = useState('pending');
    const [isSubmitting, setIsSubmitting] = useState(false);
    async function handleApprove() {
        setIsSubmitting(true);
        // Placeholder for ABDM consent approval API call
        // In the actual implementation, this would call the ABDM service
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setConsentState('approved');
        setIsSubmitting(false);
    }
    async function handleDeny() {
        setIsSubmitting(true);
        // Placeholder for ABDM consent denial
        await new Promise((resolve) => setTimeout(resolve, 500));
        setConsentState('denied');
        setIsSubmitting(false);
    }
    return (_jsxs("div", { className: "p-6 flex flex-col gap-6", children: [_jsxs("div", { className: "text-center", children: [_jsx("div", { className: "mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4", children: _jsx(ShieldCheck, { className: "text-primary", size: 24 }) }), _jsx("h2", { className: "text-xl font-semibold text-foreground", children: "ABDM Consent Request" }), _jsx("p", { className: "mt-1 text-sm text-muted-foreground", children: "Review and manage your health data consent" })] }), _jsxs("div", { className: "rounded-lg border border-border bg-muted/50 p-3", children: [_jsx("p", { className: "text-xs text-muted-foreground uppercase tracking-wide", children: "Consent ID" }), _jsx("p", { className: "text-sm font-mono text-foreground mt-1 break-all", children: id })] }), consentState === 'pending' && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "space-y-3", children: [_jsx("h3", { className: "text-sm font-medium text-foreground", children: "Request Details" }), _jsxs("div", { className: "space-y-2 text-sm text-muted-foreground", children: [_jsx("p", { children: "A healthcare provider is requesting access to your health records." }), _jsxs("ul", { className: "list-disc list-inside space-y-1 ml-1", children: [_jsx("li", { children: "Access type: View and download" }), _jsx("li", { children: "Data categories: prescriptions, lab reports, discharge summaries" }), _jsx("li", { children: "Valid until: 30 days from approval" })] })] })] }), _jsxs("div", { className: "flex gap-3 pt-2", children: [_jsxs("button", { onClick: handleDeny, disabled: isSubmitting, className: "flex-1 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2", children: [_jsx(XCircle, { size: 16 }), "Deny"] }), _jsxs("button", { onClick: handleApprove, disabled: isSubmitting, className: "flex-1 inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2", children: [_jsx(CheckCircle, { size: 16 }), isSubmitting ? 'Processing...' : 'Approve'] })] })] })), consentState === 'approved' && (_jsxs("div", { className: "text-center py-4", children: [_jsx("div", { className: "mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4", children: _jsx(CheckCircle, { className: "text-success", size: 32 }) }), _jsx("h3", { className: "text-lg font-medium text-foreground", children: "Consent Approved" }), _jsx("p", { className: "text-sm text-muted-foreground mt-2", children: "You have granted access to your health records. The provider will be notified." }), _jsx(Link, { to: "/login", className: "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 mt-6", children: "Go to Login" })] })), consentState === 'denied' && (_jsxs("div", { className: "text-center py-4", children: [_jsx("div", { className: "mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4", children: _jsx(XCircle, { className: "text-destructive", size: 32 }) }), _jsx("h3", { className: "text-lg font-medium text-foreground", children: "Consent Denied" }), _jsx("p", { className: "text-sm text-muted-foreground mt-2", children: "You have declined to share your health records with this provider." }), _jsx(Link, { to: "/login", className: "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 mt-6", children: "Go to Login" })] })), _jsx("p", { className: "text-xs text-muted-foreground text-center", children: "This consent request is part of the Ayushman Bharat Digital Mission (ABDM) framework. Your data is protected under the DPDP Act 2023." })] }));
}
