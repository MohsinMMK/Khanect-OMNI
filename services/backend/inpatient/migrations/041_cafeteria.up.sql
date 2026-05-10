-- v0.42 Cafeteria & Dietary Deep

-- 01 Patient Meal Ordering
CREATE TABLE IF NOT EXISTS cafeteria_meal_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID,
    order_date DATE NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    diet_type TEXT NOT NULL DEFAULT 'regular' CHECK (diet_type IN ('regular', 'diabetic', 'renal', 'cardiac', 'low_sodium', 'clear_liquid', 'full_liquid', 'soft', 'pureed')),
    food_items JSONB NOT NULL DEFAULT '[]',
    special_instructions TEXT,
    delivery_time TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'ready', 'delivered', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 02 Diet Prescription Kitchen
CREATE TABLE IF NOT EXISTS cafeteria_diet_prescriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    prescribed_by UUID,
    prescription_date DATE NOT NULL,
    diet_category TEXT NOT NULL,
    calories_per_day INT,
    protein_grams INT,
    carbohydrate_grams INT,
    fat_grams INT,
    sodium_mg INT,
    fluid_restriction_ml INT,
    texture_modification TEXT CHECK (texture_modification IN ('regular', 'soft', 'minced', 'pureed', 'liquid')),
    restrictions TEXT[],
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'discontinued', 'modified')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 03 Therapeutic Diets
CREATE TABLE IF NOT EXISTS cafeteria_therapeutic_diets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    diet_name TEXT NOT NULL,
    diet_code TEXT NOT NULL,
    description TEXT,
    indications TEXT[],
    allowed_foods TEXT[],
    restricted_foods TEXT[],
    sample_menu JSONB,
    nutrition_profile JSONB,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 04 Food Allergy Alerts
CREATE TABLE IF NOT EXISTS cafeteria_allergy_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    allergen TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('mild', 'moderate', 'severe', 'life_threatening')),
    reaction_description TEXT,
    confirmed_by UUID,
    confirmation_date DATE,
    kitchen_notified BOOLEAN NOT NULL DEFAULT false,
    notification_time TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'resolved', 'updated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 05 Kitchen Inventory
CREATE TABLE IF NOT EXISTS cafeteria_kitchen_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    item_name TEXT NOT NULL,
    item_category TEXT NOT NULL CHECK (item_category IN ('produce', 'dairy', 'meat', 'grains', 'spices', 'beverages', 'supplies')),
    quantity NUMERIC(10,2) NOT NULL DEFAULT 0,
    unit TEXT NOT NULL,
    reorder_level NUMERIC(10,2),
    reorder_quantity NUMERIC(10,2),
    supplier TEXT,
    batch_number TEXT,
    expiry_date DATE,
    storage_location TEXT,
    cost_per_unit NUMERIC(10,2),
    status TEXT NOT NULL DEFAULT 'in_stock' CHECK (status IN ('in_stock', 'low_stock', 'out_of_stock', 'expired')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 06 Nutrition Counseling
CREATE TABLE IF NOT EXISTS cafeteria_nutrition_counseling (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    patient_id UUID NOT NULL,
    dietitian_id UUID,
    session_date DATE NOT NULL,
    session_type TEXT NOT NULL CHECK (session_type IN ('initial', 'follow_up', 'discharge', 'group')),
    chief_concern TEXT,
    assessment_notes TEXT,
    recommendations TEXT,
    goals TEXT[],
    follow_up_required BOOLEAN NOT NULL DEFAULT false,
    follow_up_date DATE,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 07 Meal Planning
CREATE TABLE IF NOT EXISTS cafeteria_meal_planning (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    plan_date DATE NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    menu_items JSONB NOT NULL DEFAULT '[]',
    estimated_servings INT NOT NULL DEFAULT 0,
    special_diet_count INT NOT NULL DEFAULT 0,
    prepared_by UUID,
    approved_by UUID,
    preparation_start_time TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_preparation', 'ready', 'served')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 08 Food Quality
CREATE TABLE IF NOT EXISTS cafeteria_food_quality (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    inspection_date DATE NOT NULL,
    inspector_id UUID,
    item_category TEXT NOT NULL,
    temperature_c NUMERIC(4,1),
    appearance_score INT CHECK (appearance_score BETWEEN 1 AND 5),
    taste_score INT CHECK (taste_score BETWEEN 1 AND 5),
    texture_score INT CHECK (texture_score BETWEEN 1 AND 5),
    overall_score INT CHECK (overall_score BETWEEN 1 AND 5),
    issues_found TEXT[],
    corrective_actions TEXT,
    status TEXT NOT NULL DEFAULT 'passed' CHECK (status IN ('passed', 'failed', 'needs_improvement')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 09 Dietitian Schedule
CREATE TABLE IF NOT EXISTS cafeteria_dietitian_schedule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    dietitian_id UUID NOT NULL,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    location TEXT,
    session_type TEXT NOT NULL DEFAULT 'individual' CHECK (session_type IN ('individual', 'group', 'ward_round', 'screening')),
    max_patients INT,
    booked_patients INT NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'full', 'cancelled', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10 Special Events
CREATE TABLE IF NOT EXISTS cafeteria_special_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    event_name TEXT NOT NULL,
    event_date DATE NOT NULL,
    event_type TEXT NOT NULL CHECK (event_type IN ('holiday_menu', 'cultural_celebration', 'health_campaign', 'staff_event')),
    description TEXT,
    special_menu JSONB,
    expected_attendees INT,
    organizer_id UUID,
    budget NUMERIC(12,2),
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'approved', 'in_preparation', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11 Food Waste
CREATE TABLE IF NOT EXISTS cafeteria_food_waste (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    record_date DATE NOT NULL,
    waste_category TEXT NOT NULL CHECK (waste_category IN ('preparation', 'plate_waste', 'expired', 'spoiled')),
    food_item TEXT,
    quantity_kg NUMERIC(8,2),
    estimated_cost NUMERIC(10,2),
    reason TEXT,
    department TEXT,
    disposal_method TEXT,
    recorded_by UUID,
    status TEXT NOT NULL DEFAULT 'recorded' CHECK (status IN ('recorded', 'reviewed', 'action_taken')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12 Kitchen Staff
CREATE TABLE IF NOT EXISTS cafeteria_kitchen_staff (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    staff_id UUID NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('head_chef', 'sous_chef', 'cook', 'dietitian', 'nutritionist', 'food_handler', 'supervisor')),
    shift TEXT NOT NULL CHECK (shift IN ('morning', 'afternoon', 'night', 'rotating')),
    certification TEXT[],
    specialties TEXT[],
    join_date DATE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    emergency_contact TEXT,
    health_clearance_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'on_leave', 'terminated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_cafeteria_meal_orders ON cafeteria_meal_orders(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_diet_prescriptions ON cafeteria_diet_prescriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_therapeutic_diets ON cafeteria_therapeutic_diets(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_allergy_alerts ON cafeteria_allergy_alerts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_kitchen_inventory ON cafeteria_kitchen_inventory(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_nutrition_counseling ON cafeteria_nutrition_counseling(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_meal_planning ON cafeteria_meal_planning(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_food_quality ON cafeteria_food_quality(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_dietitian_schedule ON cafeteria_dietitian_schedule(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_special_events ON cafeteria_special_events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_food_waste ON cafeteria_food_waste(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cafeteria_kitchen_staff ON cafeteria_kitchen_staff(tenant_id);

-- RLS
ALTER TABLE cafeteria_meal_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_meal_orders FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_diet_prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_diet_prescriptions FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_therapeutic_diets ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_therapeutic_diets FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_allergy_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_allergy_alerts FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_kitchen_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_kitchen_inventory FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_nutrition_counseling ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_nutrition_counseling FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_meal_planning ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_meal_planning FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_food_quality ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_food_quality FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_dietitian_schedule ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_dietitian_schedule FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_special_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_special_events FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_food_waste ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_food_waste FORCE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_kitchen_staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE cafeteria_kitchen_staff FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation_policy ON cafeteria_meal_orders USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_diet_prescriptions USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_therapeutic_diets USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_allergy_alerts USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_kitchen_inventory USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_nutrition_counseling USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_meal_planning USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_food_quality USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_dietitian_schedule USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_special_events USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_food_waste USING (tenant_id = current_setting('app.current_tenant')::UUID);
CREATE POLICY tenant_isolation_policy ON cafeteria_kitchen_staff USING (tenant_id = current_setting('app.current_tenant')::UUID);
