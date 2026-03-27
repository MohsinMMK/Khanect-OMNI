import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { createFileRoute } from '@tanstack/react-router';
// No loader needed for creation form
export const Route = createFileRoute('/_authenticated/_admin/patients/new')({
    component: NewPatientPage,
});
function NewPatientPage() {
    return (_jsxs("div", { className: "p-4", children: [_jsx("h1", { className: "text-2xl font-semibold", children: "New Patient" }), _jsx("p", { className: "text-gray-600", children: "Patient creation form will be implemented here." })] }));
}
