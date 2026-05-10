-- Drop RLS policies
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_meal_orders;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_diet_prescriptions;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_therapeutic_diets;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_allergy_alerts;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_kitchen_inventory;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_nutrition_counseling;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_meal_planning;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_food_quality;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_dietitian_schedule;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_special_events;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_food_waste;
DROP POLICY IF EXISTS tenant_isolation_policy ON cafeteria_kitchen_staff;

-- Drop tables
DROP TABLE IF EXISTS cafeteria_kitchen_staff;
DROP TABLE IF EXISTS cafeteria_food_waste;
DROP TABLE IF EXISTS cafeteria_special_events;
DROP TABLE IF EXISTS cafeteria_dietitian_schedule;
DROP TABLE IF EXISTS cafeteria_food_quality;
DROP TABLE IF EXISTS cafeteria_meal_planning;
DROP TABLE IF EXISTS cafeteria_nutrition_counseling;
DROP TABLE IF EXISTS cafeteria_kitchen_inventory;
DROP TABLE IF EXISTS cafeteria_allergy_alerts;
DROP TABLE IF EXISTS cafeteria_therapeutic_diets;
DROP TABLE IF EXISTS cafeteria_diet_prescriptions;
DROP TABLE IF EXISTS cafeteria_meal_orders;
