DROP TABLE IF EXISTS lab_panel_tests;
DROP TABLE IF EXISTS lab_panels;
DROP TABLE IF EXISTS lab_results;

ALTER TABLE fulfillment_queue
    DROP COLUMN IF EXISTS ordered_by,
    DROP COLUMN IF EXISTS panel_id,
    DROP COLUMN IF EXISTS panel_name,
    DROP COLUMN IF EXISTS test_count;
