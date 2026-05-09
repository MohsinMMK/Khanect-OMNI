-- v0.17 Staff Management & HR

-- 01 Employee Master
CREATE TABLE IF NOT EXISTS hr_employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_code TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    department TEXT,
    designation TEXT,
    date_of_joining DATE,
    employment_type TEXT CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'on_leave', 'terminated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Attendance & Leave
CREATE TABLE IF NOT EXISTS hr_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    attendance_date DATE NOT NULL,
    check_in TIMESTAMPTZ,
    check_out TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'half_day')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS hr_leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    leave_type TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Payroll Integration
CREATE TABLE IF NOT EXISTS hr_payroll_runs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    payroll_period TEXT NOT NULL,
    total_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'processed', 'paid')),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Shift Roster v2
CREATE TABLE IF NOT EXISTS hr_shift_rosters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    shift_date DATE NOT NULL,
    shift_type TEXT NOT NULL,
    start_time TIME,
    end_time TIME,
    department TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Skill Matrix
CREATE TABLE IF NOT EXISTS hr_skill_matrices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    skill_name TEXT NOT NULL,
    proficiency_level INT NOT NULL CHECK (proficiency_level BETWEEN 1 AND 5),
    certified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Training & Certification
CREATE TABLE IF NOT EXISTS hr_training_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    training_name TEXT NOT NULL,
    training_type TEXT,
    completion_date DATE,
    expiry_date DATE,
    certificate_url TEXT,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Performance Review
CREATE TABLE IF NOT EXISTS hr_performance_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    review_period TEXT NOT NULL,
    overall_rating INT CHECK (overall_rating BETWEEN 1 AND 5),
    reviewer_id UUID,
    review_date DATE,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Recruitment Tracking
CREATE TABLE IF NOT EXISTS hr_recruitment_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    job_title TEXT NOT NULL,
    department TEXT,
    vacancies INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'on_hold')),
    posted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Exit & Offboarding
CREATE TABLE IF NOT EXISTS hr_exit_offboarding (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    resignation_date DATE,
    last_working_date DATE,
    exit_reason TEXT,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Staff Directory
-- (uses hr_employees table)

-- 11 Payroll Deductions
CREATE TABLE IF NOT EXISTS hr_payroll_deductions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    employee_id UUID NOT NULL,
    deduction_type TEXT NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    effective_from DATE NOT NULL,
    effective_to DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 HR Analytics
CREATE TABLE IF NOT EXISTS hr_analytics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_value NUMERIC(12,2),
    metric_period TEXT NOT NULL,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_hr_employees_tenant ON hr_employees(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hr_attendance_employee ON hr_attendance(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_leave_requests ON hr_leave_requests(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_payroll_runs ON hr_payroll_runs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hr_shift_rosters ON hr_shift_rosters(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_skill_matrices ON hr_skill_matrices(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_training_records ON hr_training_records(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_performance_reviews ON hr_performance_reviews(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_recruitment_jobs ON hr_recruitment_jobs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hr_exit_offboarding ON hr_exit_offboarding(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_payroll_deductions ON hr_payroll_deductions(tenant_id, employee_id);
CREATE INDEX IF NOT EXISTS idx_hr_analytics ON hr_analytics(tenant_id);
