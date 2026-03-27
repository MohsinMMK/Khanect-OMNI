import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createLazyFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { documentsListQueryOptions } from '../lib/server-fns/documents';
export const Route = createLazyFileRoute('/_authenticated/_admin/documents')({
    component: DocumentsPage,
});
function DocumentsPage() {
    const { data } = useSuspenseQuery(documentsListQueryOptions);
    const formatFileSize = (bytes) => {
        if (bytes === 0)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
    };
    return (_jsxs("div", { className: "p-6 space-y-6", children: [_jsxs("div", { children: [_jsx("h1", { className: "text-2xl font-semibold tracking-tight", children: "Documents" }), _jsx("p", { className: "text-muted-foreground mt-1", children: "Manage patient and staff documents" })] }), data.warning && (_jsx("div", { className: "rounded-lg bg-yellow-50 p-4 text-yellow-800", children: data.warning })), data.documents.length === 0 ? (_jsx("div", { className: "rounded-xl border bg-card p-12 shadow-sm", children: _jsxs("div", { className: "flex flex-col items-center justify-center text-center", children: [_jsx("h3", { className: "text-lg font-semibold", children: "No documents" }), _jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Documents will appear here." })] }) })) : (_jsx("div", { className: "rounded-xl border bg-card shadow-sm", children: _jsx("div", { className: "divide-y", children: data.documents.map((doc) => (_jsxs("div", { className: "p-4 flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("p", { className: "font-medium", children: doc.name }), _jsxs("p", { className: "text-sm text-muted-foreground", children: ["Uploaded by ", doc.uploadedBy, " on ", new Date(doc.createdAt).toLocaleDateString()] })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "text-sm text-muted-foreground", children: formatFileSize(doc.sizeBytes) }), _jsx("span", { className: "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium bg-muted", children: doc.type })] })] }, doc.id))) }) }))] }));
}
