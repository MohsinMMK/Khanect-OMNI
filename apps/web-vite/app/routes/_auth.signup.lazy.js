import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import { Eye, EyeSlash, CircleNotch } from '@phosphor-icons/react';
import * as v from 'valibot';
// Simple Valibot schema for form validation
const signupSchema = v.object({
    fullName: v.pipe(v.string(), v.minLength(2, 'Full name must be at least 2 characters')),
    email: v.pipe(v.string(), v.minLength(1, 'Email is required'), v.email('Enter a valid email')),
    password: v.pipe(v.string(), v.minLength(6, 'Password must be at least 6 characters')),
    tenantId: v.pipe(v.string(), v.minLength(1, 'Please select an organization')),
});
export const Route = createFileRoute('/_auth/signup')({
    component: SignupPage,
});
function SignupPage() {
    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState(null);
    const [tenants, setTenants] = useState([]);
    const [tenantsLoading, setTenantsLoading] = useState(true);
    const [tenantsError, setTenantsError] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedTenant, setSelectedTenant] = useState('');
    const navigate = useNavigate();
    // Load active tenants on mount
    useEffect(() => {
        let mounted = true;
        async function loadTenants() {
            try {
                const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
                const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
                if (!supabaseUrl || !supabaseKey) {
                    throw new Error('Supabase configuration missing');
                }
                const supabase = createClient(supabaseUrl, supabaseKey);
                const { data, error } = await supabase
                    .from('tenants')
                    .select('id, name')
                    .eq('is_active', true)
                    .order('name');
                if (error)
                    throw error;
                if (!mounted)
                    return;
                setTenants(data || []);
                if (data && data.length === 1) {
                    setSelectedTenant(data[0].id);
                }
            }
            catch (err) {
                if (!mounted)
                    return;
                setTenantsError(err instanceof Error ? err.message : 'Failed to load organizations');
            }
            finally {
                if (mounted)
                    setTenantsLoading(false);
            }
        }
        void loadTenants();
        return () => {
            mounted = false;
        };
    }, []);
    async function handleSubmit(e) {
        e.preventDefault();
        setServerError(null);
        setIsSubmitting(true);
        const formData = new FormData(e.currentTarget);
        const fullName = formData.get('fullName');
        const email = formData.get('email');
        const password = formData.get('password');
        const tenantId = selectedTenant;
        // Client-side validation
        const result = v.safeParse(signupSchema, { fullName, email, password, tenantId });
        if (!result.success) {
            setServerError(result.issues[0]?.message || 'Invalid input');
            setIsSubmitting(false);
            return;
        }
        try {
            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
            const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
            if (!supabaseUrl || !supabaseKey) {
                throw new Error('Supabase configuration missing');
            }
            const supabase = createClient(supabaseUrl, supabaseKey);
            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        full_name: fullName,
                        tenant_id: tenantId,
                    },
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });
            if (error) {
                throw error;
            }
            navigate({ to: '/login', search: { message: 'Check your email to confirm your account' } });
        }
        catch (err) {
            setServerError(err instanceof Error ? err.message : 'Unable to create account');
        }
        finally {
            setIsSubmitting(false);
        }
    }
    return (_jsxs("div", { className: "p-6 flex flex-col gap-6", children: [_jsxs("div", { className: "text-center", children: [_jsx("h2", { className: "text-2xl font-semibold text-foreground", children: "Sign Up Account" }), _jsx("p", { className: "mt-1.5 text-sm text-muted-foreground", children: "Enter your personal data to create your account." })] }), serverError && (_jsx("div", { className: "rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive", children: serverError })), tenantsError && (_jsx("div", { className: "rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive", children: tenantsError })), _jsxs("form", { onSubmit: handleSubmit, className: "flex flex-col gap-4", children: [_jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx("label", { htmlFor: "fullName", className: "text-xs text-muted-foreground", children: "Full Name" }), _jsx("input", { id: "fullName", name: "fullName", type: "text", placeholder: "eg. Dr. Jane Smith", autoComplete: "name", required: true, className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" })] }), _jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx("label", { htmlFor: "email", className: "text-xs text-muted-foreground", children: "Email" }), _jsx("input", { id: "email", name: "email", type: "email", placeholder: "eg. john@hospital.com", autoComplete: "email", required: true, className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50" })] }), _jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx("label", { htmlFor: "password", className: "text-xs text-muted-foreground", children: "Password" }), _jsxs("div", { className: "relative", children: [_jsx("input", { id: "password", name: "password", type: showPassword ? 'text' : 'password', placeholder: "Enter your password", autoComplete: "new-password", required: true, className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 pr-10" }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), className: "absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground", "aria-label": showPassword ? 'Hide password' : 'Show password', children: showPassword ? _jsx(EyeSlash, { size: 16 }) : _jsx(Eye, { size: 16 }) })] })] }), _jsxs("div", { className: "flex flex-col gap-1.5", children: [_jsx("label", { htmlFor: "tenantId", className: "text-xs text-muted-foreground", children: "Organization" }), tenantsLoading ? (_jsx("div", { className: "h-9 w-full rounded-md border border-input bg-muted animate-pulse" })) : (_jsxs("select", { id: "tenantId", name: "tenantId", value: selectedTenant, onChange: (e) => setSelectedTenant(e.target.value), required: true, disabled: !!tenantsError || tenants.length === 0, className: "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50", children: [_jsx("option", { value: "", children: "Select organization" }), tenants.map((tenant) => (_jsx("option", { value: tenant.id, children: tenant.name }, tenant.id)))] })), !tenantsLoading && !tenantsError && tenants.length === 0 && (_jsx("p", { className: "text-xs text-destructive", children: "No active organizations available for signup." }))] }), _jsx("button", { type: "submit", disabled: isSubmitting || tenantsLoading || !!tenantsError || tenants.length === 0, className: "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 mt-2 w-full", children: isSubmitting ? (_jsxs(_Fragment, { children: [_jsx(CircleNotch, { className: "animate-spin", size: 16 }), "Creating account\u2026"] })) : ('Sign Up') })] }), _jsxs("div", { className: "relative", children: [_jsx("div", { className: "absolute inset-0 flex items-center", children: _jsx("span", { className: "w-full border-t border-border" }) }), _jsx("div", { className: "relative flex justify-center text-xs uppercase", children: _jsx("span", { className: "bg-card px-2 text-muted-foreground", children: "or" }) })] }), _jsxs("p", { className: "text-center text-sm text-muted-foreground", children: ["Already have an account?", ' ', _jsx(Link, { to: "/login", className: "font-semibold text-foreground hover:text-foreground/80 transition-colors", children: "Log in" })] })] }));
}
