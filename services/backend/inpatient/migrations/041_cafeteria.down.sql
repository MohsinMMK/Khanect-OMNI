-- Drop triggers first
DROP TRIGGER IF EXISTS update_cafeteria_meal_orders_updated_at ON cafeteria_patient_meal_orders;
DROP TRIGGER IF EXISTS update_cafeteria_diet_prescription_updated_at ON cafeteria_diet_prescription_kitchen;
DROP TRIGGER IF EXISTS update_cafeteria_therapeutic_diets_updated_at ON cafeteria_therapeutic_diets;
DROP TRIGGER IF EXISTS update_cafeteria_allergy_alerts_updated_at ON cafeteria_food_allergy_alerts;
DROP TRIGGER IF EXISTS update_cafeteria_kitchen_inventory_updated_at ON cafeteria_kitchen_inventory;
DROP TRIGGER IF EXISTS update_cafeteria_nutrition_counseling_updated_at ON cafeteria_nutrition_counseling;
DROP TRIGGER IF EXISTS update_cafeteria_meal_planning_updated_at ON cafeteria_meal_planning;
DROP TRIGGER IF EXISTS update_cafeteria_quality_control_updated_at ON cafeteria_food_quality_control;
DROP TRIGGER IF EXISTS update_cafeteria_dietitian_schedules_updated_at ON cafeteria_dietitian_schedules;
DROP TRIGGER IF EXISTS update_cafeteria_special_events_updated_at ON cafeteria_special_events_catering;
DROP TRIGGER IF EXISTS update_cafeteria_food_waste_updated_at ON cafeteria_food_waste_tracking;
DROP TRIGGER IF EXISTS update_cafeteria_kitchen_staff_updated_at ON cafeteria_kitchen_staff;

-- Drop function
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_patient_meal_orders;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_diet_prescription_kitchen;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_therapeutic_diets;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_food_allergy_alerts;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_kitchen_inventory;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_nutrition_counseling;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_meal_planning;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_food_quality_control;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_dietitian_schedules;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_special_events_catering;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_food_waste_tracking;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_kitchen_staff;

-- Drop tables
DROP TABLE IF EXISTS cafeteria_kitchen_staff;
DROP TABLE IF EXISTS cafeteria_food_waste_tracking;
DROP TABLE IF EXISTS cafeteria_special_events_catering;
DROP TABLE IF EXISTS cafeteria_dietitian_schedules;
DROP TABLE IF EXISTS cafeteria_food_quality_control;
DROP TABLE IF EXISTS cafeteria_meal_planning;
DROP TABLE IF EXISTS cafeteria_nutrition_counseling;
DROP TABLE IF EXISTS cafeteria_kitchen_inventory;
DROP TABLE IF EXISTS cafeteria_food_allergy_alerts;
DROP TABLE IF EXISTS cafeteria_therapeutic_diets;
DROP TABLE IF EXISTS cafeteria_diet_prescription_kitchen;
DROP TABLE IF EXISTS cafeteria_patient_meal_orders;