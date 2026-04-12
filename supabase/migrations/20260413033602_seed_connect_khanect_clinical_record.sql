-- Seed clinical record for connect@khanect.com (test patient).
-- Idempotent: skips gracefully if patient not found; uses ON CONFLICT DO NOTHING or WHERE NOT EXISTS.

DO $$
DECLARE
  v_patient_id UUID;
  v_tenant_id  UUID;
BEGIN
  SELECT id, tenant_id INTO v_patient_id, v_tenant_id
  FROM patients
  WHERE email = 'connect@khanect.com'
  LIMIT 1;

  IF v_patient_id IS NULL THEN
    RAISE NOTICE 'connect@khanect.com patient not found — skipping clinical seed';
    RETURN;
  END IF;

  -- ─── 1. Demographics ───────────────────────────────────────────────────────
  UPDATE patients SET
    first_name             = COALESCE(NULLIF(first_name, ''), 'Arjun'),
    last_name              = COALESCE(NULLIF(last_name,  ''), 'Reddy'),
    date_of_birth          = COALESCE(date_of_birth, '1986-05-14'),
    gender                 = COALESCE(gender, 'male'),
    phone                  = COALESCE(phone, '+91 98765 12345'),
    blood_type             = COALESCE(blood_type, 'O+'),
    allergies              = COALESCE(allergies, ARRAY['Penicillin (severe)', 'Peanuts (mild)']),
    medical_history        = COALESCE(medical_history,
      'Hypertension (dx 2021); Type 2 Diabetes (dx 2023); Appendectomy 2010.'),
    city                   = COALESCE(city, 'Hyderabad'),
    state                  = COALESCE(state, 'Telangana'),
    country                = COALESCE(country, 'India'),
    emergency_contact_name = COALESCE(emergency_contact_name, 'Priya Reddy'),
    emergency_contact_phone= COALESCE(emergency_contact_phone, '+91 98765 67890'),
    abha_number            = COALESCE(abha_number, '14234567890123')
  WHERE id = v_patient_id;

  -- ─── 2. Vitals (10 weekly readings, oldest first) ──────────────────────────
  INSERT INTO patient_vitals
    (tenant_id, patient_id, recorded_at,
     temperature_c, pulse_bpm, systolic_bp, diastolic_bp,
     oxygen_saturation_pct, respiratory_rate_bpm, notes)
  SELECT
    v_tenant_id, v_patient_id,
    NOW() - (n || ' weeks')::INTERVAL,
    temp_c, pulse, sys, dia, spo2, rr, note
  FROM (VALUES
    (10, 36.8, 80, 142, 92, 97.5, 16, 'Routine check'),
    ( 9, 37.0, 84, 144, 94, 97.0, 17, NULL),
    ( 8, 36.6, 78, 140, 90, 98.0, 15, 'Feeling better'),
    ( 7, 36.9, 88, 146, 96, 96.5, 18, NULL),
    ( 6, 37.1, 82, 143, 93, 97.8, 16, NULL),
    ( 5, 36.7, 76, 138, 88, 98.5, 15, 'BP improving with meds'),
    ( 4, 37.2, 85, 145, 95, 97.2, 17, NULL),
    ( 3, 36.8,102, 148, 96, 96.8, 19, 'Patient reports palpitations after exercise'),
    ( 2, 36.6, 79, 136, 87, 98.2, 15, 'Responding well to Amlodipine'),
    ( 1, 36.7, 77, 132, 85, 98.8, 14, 'Target BP nearly reached')
  ) AS t(n, temp_c, pulse, sys, dia, spo2, rr, note)
  WHERE NOT EXISTS (
    SELECT 1 FROM patient_vitals
    WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
    LIMIT 1
  );

  -- ─── 3. Diagnoses ──────────────────────────────────────────────────────────
  INSERT INTO patient_diagnoses
    (tenant_id, patient_id, recorded_at, code, system, label, status, notes)
  SELECT v_tenant_id, v_patient_id, rec_at, code, sys, label, status, notes
  FROM (VALUES
    ('2021-03-12'::TIMESTAMPTZ, 'I10',   'ICD-10', 'Hypertension',                'active',   'Essential hypertension, dx March 2021. On Amlodipine 5mg.'),
    ('2023-06-18'::TIMESTAMPTZ, 'E11.9', 'ICD-10', 'Type 2 Diabetes Mellitus',    'active',   'Non-insulin dependent. HbA1c 7.1% (April 2026). On Metformin 500mg BD.'),
    ('2024-11-05'::TIMESTAMPTZ, 'J30.1', 'ICD-10', 'Seasonal allergic rhinitis',  'resolved', 'Resolved with seasonal antihistamine course.')
  ) AS t(rec_at, code, sys, label, status, notes)
  WHERE NOT EXISTS (
    SELECT 1 FROM patient_diagnoses
    WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
    LIMIT 1
  );

  -- ─── 4. Medications ────────────────────────────────────────────────────────
  INSERT INTO patient_medications
    (tenant_id, patient_id, prescribed_at, name, generic_name, dosage, frequency,
     route, duration_days, status, instructions, prescriber_name)
  SELECT v_tenant_id, v_patient_id, prescribed_at, name, generic_name, dosage,
         frequency, route, duration_days, status, instructions, prescriber_name
  FROM (VALUES
    (NOW() - INTERVAL '2 months', 'Metformin',    'Metformin HCl', '500mg', 'Twice daily',   'Oral', NULL,  'active', 'Take with meals. Monitor blood glucose.', 'Dr. Khanect Admin'),
    (NOW() - INTERVAL '2 months', 'Amlodipine',   'Amlodipine',   '5mg',   'Once daily',    'Oral', NULL,  'active', 'Take in the morning. Monitor BP weekly.', 'Dr. Khanect Admin'),
    (NOW() - INTERVAL '1 month',  'Atorvastatin', 'Atorvastatin', '10mg',  'Once at night', 'Oral', 90,   'active', 'Take at bedtime. Avoid grapefruit juice.', 'Dr. Khanect Admin')
  ) AS t(prescribed_at, name, generic_name, dosage, frequency, route, duration_days, status, instructions, prescriber_name)
  WHERE NOT EXISTS (
    SELECT 1 FROM patient_medications
    WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
    LIMIT 1
  );

  -- ─── 5. Clinical notes ─────────────────────────────────────────────────────
  INSERT INTO patient_clinical_notes
    (tenant_id, patient_id, recorded_at, note_type, title, body, author_name)
  SELECT v_tenant_id, v_patient_id, recorded_at, note_type, title, body, author_name
  FROM (VALUES
    (
      NOW() - INTERVAL '8 weeks', 'progress', 'Initial Hypertension Follow-up',
      E'S: Patient presents for follow-up of hypertension. Reports occasional mild headaches in the morning. No chest pain, shortness of breath, or palpitations. Compliant with Amlodipine 5mg OD.\n\nO: BP 144/94 mmHg (right arm, seated). HR 84 bpm, regular. Weight 78 kg. No peripheral oedema. Lungs clear to auscultation.\n\nA: Essential hypertension — suboptimally controlled. No end-organ damage signs on today''s examination.\n\nP: Continue Amlodipine 5mg. Reinforce low-sodium diet and regular walking 30 min/day. Repeat BP in 4 weeks. Order lipid profile and renal function tests.',
      'Dr. Khanect Admin'
    ),
    (
      NOW() - INTERVAL '6 weeks', 'assessment', 'Diabetes Initial Assessment',
      E'S: Patient referred for newly diagnosed Type 2 Diabetes (HbA1c 8.4%, June 2023). Asymptomatic. Diet heavy in refined carbohydrates. Sedentary desk job. Family history of DM2 (father).\n\nO: Fasting glucose 156 mg/dL. Weight 78 kg, BMI 27.4. BP 142/90. Fundoscopy deferred to ophthalmology. Feet: no neuropathy signs.\n\nA: Type 2 Diabetes Mellitus, newly diagnosed. Risk factors: overweight, sedentary, family history, concurrent HTN.\n\nP: Start Metformin 500mg BD with meals. Diabetes self-monitoring education. Referral: ophthalmology (annual retinal screening), podiatry. Target HbA1c <7%. Review in 8 weeks.',
      'Dr. Khanect Admin'
    ),
    (
      NOW() - INTERVAL '4 weeks', 'progress', 'Combined HTN + DM Review',
      E'S: 8-week review for HTN and DM2. Patient reports tolerating Metformin well — no GI side effects after initial 2 weeks. Morning headaches resolved. BP home readings averaging 138/88.\n\nO: BP 138/88 mmHg. HR 82 bpm. Fasting glucose 142 mg/dL. Weight 76.5 kg (down 1.5 kg). HbA1c not yet due (will check at 3-month mark).\n\nA: HTN improving — continue current regimen. DM2 partially controlled; diet adherence variable.\n\nP: Continue all medications unchanged. Add Atorvastatin 10mg ON (LDL 138 mg/dL from last labs). Encourage carbohydrate counting. Repeat labs in 6 weeks.',
      'Dr. Khanect Admin'
    ),
    (
      NOW() - INTERVAL '2 weeks', 'plan', 'Lab Review and Medication Optimisation',
      E'S: Presenting for review of recent labs. Reports good compliance with all three medications. Energy levels improved. No adverse effects.\n\nO: BP 132/85 mmHg — best reading to date. HR 79 bpm. HbA1c 7.1% (improved from 8.4%). Fasting glucose 142 mg/dL. LDL 112 mg/dL (down from 138). HDL 42 mg/dL. eGFR 88 mL/min.\n\nA: HTN well-controlled — approaching target <130/80. DM2 improving trend — HbA1c 7.1%, target <7%. Dyslipidaemia responding to statin.\n\nP: No medication changes at this time. Ophthalmology referral confirmed for next month. Schedule HbA1c recheck in 3 months. Reinforce weight loss goal (target 74 kg). Counsel re: exercise — 150 min/week moderate aerobic activity.',
      'Dr. Khanect Admin'
    ),
    (
      NOW() - INTERVAL '3 days', 'progress', 'Routine Follow-up',
      E'S: Patient presents for routine follow-up. Feeling well overall. No new complaints. Reports walking 25 min daily and has reduced rice intake significantly.\n\nO: BP 128/84 mmHg. HR 77 bpm, regular. RR 14. SpO2 98.8% on room air. Temperature 36.7°C. Weight 76 kg. General examination unremarkable.\n\nA: Good progress across all three conditions. BP approaching target. DM2 improving. Lipids trending down.\n\nP: Maintain current medications. Encourage continued lifestyle changes. Next comprehensive review in 3 months with repeat HbA1c, lipid profile, and renal panel. Ophthalmology appointment confirmed.',
      'Dr. Khanect Admin'
    )
  ) AS t(recorded_at, note_type, title, body, author_name)
  WHERE NOT EXISTS (
    SELECT 1 FROM patient_clinical_notes
    WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
    LIMIT 1
  );

  -- ─── 6. Lab results ────────────────────────────────────────────────────────
  INSERT INTO patient_lab_results
    (tenant_id, patient_id, resulted_at, test_name, status, result_value,
     reference_range, unit, interpretation, notes)
  SELECT v_tenant_id, v_patient_id, resulted_at, test_name, 'final',
         result_value, reference_range, unit, interpretation, notes
  FROM (VALUES
    (NOW() - INTERVAL '2 weeks', 'HbA1c',              '7.1',  '4.0–5.6',   '%',      'Elevated — above normal, monitoring for DM control', 'Improved from 8.4% (June 2023)'),
    (NOW() - INTERVAL '2 weeks', 'Fasting Glucose',    '142',  '70–99',     'mg/dL',  'Elevated',          NULL),
    (NOW() - INTERVAL '4 weeks', 'LDL Cholesterol',    '112',  '<100',      'mg/dL',  'Borderline high',   'Improved from 138 mg/dL. On Atorvastatin 10mg.'),
    (NOW() - INTERVAL '4 weeks', 'HDL Cholesterol',    '42',   '>40 (M)',   'mg/dL',  'Normal',            NULL),
    (NOW() - INTERVAL '4 weeks', 'Total Cholesterol',  '198',  '<200',      'mg/dL',  'Normal',            NULL),
    (NOW() - INTERVAL '4 weeks', 'Triglycerides',      '168',  '<150',      'mg/dL',  'Borderline high',   NULL),
    (NOW() - INTERVAL '4 weeks', 'eGFR',               '88',   '>60',       'mL/min', 'Normal',            'CKD monitoring given DM2 and HTN'),
    (NOW() - INTERVAL '6 weeks', 'Haemoglobin',        '14.2', '13.5–17.5', 'g/dL',   'Normal',            NULL),
    (NOW() - INTERVAL '6 weeks', 'WBC Count',          '7.2',  '4.0–11.0',  '×10⁹/L', 'Normal',           NULL),
    (NOW() - INTERVAL '6 weeks', 'Platelet Count',     '245',  '150–400',   '×10⁹/L', 'Normal',           NULL)
  ) AS t(resulted_at, test_name, result_value, reference_range, unit, interpretation, notes)
  WHERE NOT EXISTS (
    SELECT 1 FROM patient_lab_results
    WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
    LIMIT 1
  );

  -- ─── 7. Imaging studies ────────────────────────────────────────────────────
  INSERT INTO patient_imaging_studies
    (tenant_id, patient_id, performed_at, modality, title, status, report_summary)
  SELECT v_tenant_id, v_patient_id, performed_at, modality, title, status, report_summary
  FROM (VALUES
    (NOW() - INTERVAL '3 months', 'X-RAY', 'Chest X-ray PA View', 'available',
     'No acute cardiopulmonary findings. Heart size normal. Lung fields clear. No pleural effusion or pneumothorax. Bony thorax intact.')
  ) AS t(performed_at, modality, title, status, report_summary)
  WHERE NOT EXISTS (
    SELECT 1 FROM patient_imaging_studies
    WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
    LIMIT 1
  );

  -- ─── 8. Appointments (only if table exists in this DB) ────────────────────
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'appointments') THEN
    INSERT INTO appointments
      (tenant_id, patient_id, scheduled_at, status, reason, notes)
    SELECT v_tenant_id, v_patient_id, scheduled_at, status, reason, notes
    FROM (VALUES
      (NOW() + INTERVAL '3 days',  'scheduled',  'Follow-up consultation',   'Routine HTN + DM2 follow-up. Bring BP log.'),
      (NOW() - INTERVAL '1 month', 'completed',  'Initial consultation',     'First visit. History taking and baseline investigations ordered.'),
      (NOW() - INTERVAL '2 months','completed',  'Diabetes review',          'Post-diagnosis DM2 management plan established.')
    ) AS t(scheduled_at, status, reason, notes)
    WHERE NOT EXISTS (
      SELECT 1 FROM appointments
      WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
      LIMIT 1
    );
  END IF;

  -- ─── 9. ABDM link (only if table exists in this DB) ───────────────────────
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'abdm_abha_records') THEN
    INSERT INTO abdm_abha_records
      (tenant_id, patient_id, abha_number, status, kyc_status)
    VALUES
      (v_tenant_id, v_patient_id, '14234567890123', 'LINKED', 'VERIFIED')
    ON CONFLICT DO NOTHING;
  END IF;

  -- ─── 10. Tasks (only if table exists in this DB) ──────────────────────────
  IF EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'tasks') THEN
    INSERT INTO tasks
      (tenant_id, patient_id, title, status, priority, due_at)
    SELECT v_tenant_id, v_patient_id, title, status, priority, due_at
    FROM (VALUES
      ('Review HbA1c and adjust Metformin if needed', 'pending',   'medium', NOW() + INTERVAL '1 day'),
      ('Schedule ophthalmology referral',             'pending',   'low',    NOW() + INTERVAL '7 days'),
      ('Patient education: diabetes self-monitoring', 'completed', 'medium', NULL)
    ) AS t(title, status, priority, due_at)
    WHERE NOT EXISTS (
      SELECT 1 FROM tasks
      WHERE patient_id = v_patient_id AND tenant_id = v_tenant_id
      LIMIT 1
    );
  END IF;

END $$;
