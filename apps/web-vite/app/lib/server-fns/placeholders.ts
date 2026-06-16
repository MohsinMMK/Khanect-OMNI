/**
 * Provider placeholder catalog — server function for the `_provider` catch-all
 * route's `loader`.
 *
 * The catalog is server-only data: it never ships in the client bundle, and
 * the route consumes it via `Route.useLoaderData()` per the official TanStack
 * Router data-loading pattern
 * (https://tanstack.com/router/latest/docs/guide/data-loading).
 *
 * To move the source of truth off this file (DB, CMS, config service),
 * replace the handler body — the loader contract is stable.
 */

import { createServerFn } from "@tanstack/react-start";

export type ProviderPlaceholderRoute = {
  title: string;
  description: string;
};

const PROVIDER_PLACEHOLDER_CATALOG: Record<string, ProviderPlaceholderRoute> = {
  "ambulance/dispatch": {
    "title": "Dispatch",
    "description": "Ambulance dispatch center."
  },
  "ambulance/equipment": {
    "title": "Equipment",
    "description": "Equipment and supplies."
  },
  "ambulance/fleet": {
    "title": "Ambulance Fleet",
    "description": "Ambulance fleet management."
  },
  "ambulance/fuel-tracking": {
    "title": "Fuel Tracking",
    "description": "Fuel consumption tracking."
  },
  "ambulance/gps-tracking": {
    "title": "GPS Tracking",
    "description": "Real-time GPS tracking."
  },
  "ambulance/incidents": {
    "title": "Incidents",
    "description": "Incident reporting and tracking."
  },
  "ambulance/maintenance": {
    "title": "Maintenance",
    "description": "Vehicle maintenance logs."
  },
  "ambulance/patient-handoff": {
    "title": "Patient Handoff",
    "description": "Patient handoff workflows."
  },
  "ambulance/response-analytics": {
    "title": "Response Analytics",
    "description": "Response time analytics."
  },
  "ambulance/routes": {
    "title": "Routes",
    "description": "Route planning and optimization."
  },
  "ambulance/schedules": {
    "title": "Schedules",
    "description": "Shift schedules and rosters."
  },
  "ambulance/staff": {
    "title": "Staff",
    "description": "Ambulance crew management."
  },
  "analytics/alos": {
    "title": "ALOS Analysis",
    "description": "Average length of stay metrics."
  },
  "analytics/clinical": {
    "title": "Clinical Outcomes",
    "description": "Treatment success rates and outcomes."
  },
  "analytics/custom": {
    "title": "Custom Reports",
    "description": "User-defined report builder."
  },
  "analytics/demographics": {
    "title": "Patient Demographics",
    "description": "Age, gender, and geographic distribution."
  },
  "analytics/doctors": {
    "title": "Doctor Performance",
    "description": "Physician productivity and ratings."
  },
  "analytics/executive": {
    "title": "Executive Dashboard",
    "description": "High-level hospital KPIs and metrics."
  },
  "analytics/exports": {
    "title": "Data Exports",
    "description": "Export data in various formats."
  },
  "analytics/occupancy": {
    "title": "Predictive Occupancy",
    "description": "Bed occupancy forecasts and predictions."
  },
  "analytics/operational": {
    "title": "Operational Efficiency",
    "description": "Resource utilization and efficiency metrics."
  },
  "analytics/pnl": {
    "title": "Department P&L",
    "description": "Profit and loss by department."
  },
  "analytics/readmission": {
    "title": "Readmission Rates",
    "description": "Patient readmission analysis."
  },
  "analytics/revenue": {
    "title": "Revenue Analytics",
    "description": "Revenue breakdown and trends."
  },
  "billing/cashless": {
    "title": "Cashless Claims",
    "description": "Real-time eligibility, claim submission."
  },
  "billing/cost-centers": {
    "title": "Cost Center Accounting",
    "description": "Department-wise P&L, doctor payouts."
  },
  "billing/payers": {
    "title": "Insurance Payers",
    "description": "Payers, plans, coverage rules, exclusions."
  },
  "billing/payments": {
    "title": "Payment Gateway",
    "description": "Razorpay/CCAvenue, UPI integration."
  },
  "billing/preauth": {
    "title": "Pre-authorization",
    "description": "TPA API integration, status tracking."
  },
  "billing/reconciliation": {
    "title": "Billing Reconciliation",
    "description": "TPA vs internal, settlement tracking."
  },
  "billing/recurring": {
    "title": "Invoice Automation",
    "description": "Recurring, package billing, auto-send."
  },
  "billing/reimbursement": {
    "title": "Reimbursement Claims",
    "description": "Patient pay + claim, document upload."
  },
  "billing/reports": {
    "title": "Financial Reporting",
    "description": "P&L, MIS, receivables aging."
  },
  "billing/rules": {
    "title": "Billing Rules",
    "description": "Charge master, auto-coding, tariff."
  },
  "billing/tax": {
    "title": "GST/Tax Compliance",
    "description": "Tax calculation, invoice formatting."
  },
  "billing/tpa": {
    "title": "TPA Integration",
    "description": "API specs, error handling, reconciliation."
  },
  "cafeteria/allergy-alerts": {
    "title": "Allergy Alerts",
    "description": "Food allergy alerts and monitoring."
  },
  "cafeteria/diet-prescriptions": {
    "title": "Diet Prescriptions",
    "description": "Dietary prescriptions and plans."
  },
  "cafeteria/dietary-compliance": {
    "title": "Dietary Compliance",
    "description": "Dietary compliance monitoring."
  },
  "cafeteria/event-catering": {
    "title": "Event Catering",
    "description": "Special event catering management."
  },
  "cafeteria/food-preparation": {
    "title": "Food Preparation",
    "description": "Food prep and hygiene tracking."
  },
  "cafeteria/food-safety": {
    "title": "Food Safety",
    "description": "Food safety audits and checks."
  },
  "cafeteria/kitchen-inventory": {
    "title": "Kitchen Inventory",
    "description": "Kitchen stock and supplies."
  },
  "cafeteria/meal-delivery": {
    "title": "Meal Delivery",
    "description": "Meal delivery tracking."
  },
  "cafeteria/meal-orders": {
    "title": "Meal Orders",
    "description": "Patient meal orders and tracking."
  },
  "cafeteria/menu-planning": {
    "title": "Menu Planning",
    "description": "Menu planning and scheduling."
  },
  "cafeteria/nutrition-counseling": {
    "title": "Nutrition Counseling",
    "description": "Nutrition counseling sessions."
  },
  "cafeteria/suppliers": {
    "title": "Suppliers",
    "description": "Supplier management and contracts."
  },
  "cardiology/angiography": {
    "title": "Angiography",
    "description": "Cardiology Angiography records."
  },
  "cardiology/arrhythmia": {
    "title": "Arrhythmia",
    "description": "Cardiology Arrhythmia records."
  },
  "cardiology/cath-lab": {
    "title": "Cath Lab",
    "description": "Cardiology Cath Lab records."
  },
  "cardiology/catheterization": {
    "title": "Catheterization",
    "description": "Cardiology Catheterization records."
  },
  "cardiology/ecg": {
    "title": "Ecg",
    "description": "Cardiology Ecg records."
  },
  "cardiology/echo": {
    "title": "Echo",
    "description": "Cardiology Echo records."
  },
  "cardiology/heart-failure": {
    "title": "Heart Failure",
    "description": "Cardiology Heart Failure records."
  },
  "cardiology/holter": {
    "title": "Holter",
    "description": "Cardiology Holter records."
  },
  "cardiology/pacemaker": {
    "title": "Pacemaker",
    "description": "Cardiology Pacemaker records."
  },
  "cardiology/rehab": {
    "title": "Rehab",
    "description": "Cardiology Rehab records."
  },
  "cardiology/stress-tests": {
    "title": "Stress Tests",
    "description": "Cardiology Stress Tests records."
  },
  "cardiology/surgery": {
    "title": "Surgery",
    "description": "Cardiology Surgery records."
  },
  "clinical/alerts": {
    "title": "Clinical Alerts v2",
    "description": "Escalation chains and snooze rules."
  },
  "clinical/blood-bank": {
    "title": "Blood Bank",
    "description": "Inventory, cross-match, transfusion logs."
  },
  "clinical/care-plans": {
    "title": "Care Plans",
    "description": "Patient care pathways and milestones."
  },
  "clinical/decision-support": {
    "title": "Clinical Decision Support",
    "description": "Drug alerts, protocols, and contraindications."
  },
  "clinical/dietary": {
    "title": "Dietary Management",
    "description": "Diet orders and meal plans."
  },
  "clinical/nursing": {
    "title": "Nursing Documentation",
    "description": "MAR, intake/output, shift notes."
  },
  "clinical/pathology": {
    "title": "Pathology",
    "description": "Sample tracking and QC."
  },
  "clinical/physio": {
    "title": "Physiotherapy",
    "description": "Session tracking and outcome measures."
  },
  "clinical/radiology": {
    "title": "Radiology",
    "description": "Orders, scheduling, and reports."
  },
  "compliance/audit-schedule": {
    "title": "Audit Schedule",
    "description": "Manage compliance audit schedule."
  },
  "compliance/breach-response": {
    "title": "Breach Response",
    "description": "Manage data breach responses."
  },
  "compliance/consent-audit": {
    "title": "Consent Audit",
    "description": "View consent audit trails."
  },
  "compliance/corrective-actions": {
    "title": "Corrective Actions",
    "description": "Manage corrective actions."
  },
  "compliance/data-retention": {
    "title": "Data Retention",
    "description": "Manage data retention policies."
  },
  "compliance/dpdp": {
    "title": "DPDP Compliance",
    "description": "Manage DPDP compliance and consent."
  },
  "compliance/iso": {
    "title": "ISO Documentation",
    "description": "Manage ISO compliance documentation."
  },
  "compliance/jci": {
    "title": "JCI Documentation",
    "description": "Manage JCI compliance documentation."
  },
  "compliance/nabh": {
    "title": "NABH Documentation",
    "description": "Manage NABH compliance documentation."
  },
  "compliance/policies": {
    "title": "Policies",
    "description": "Manage compliance policies."
  },
  "compliance/risk-register": {
    "title": "Risk Register",
    "description": "Manage compliance risk register."
  },
  "compliance/training": {
    "title": "Training Compliance",
    "description": "Manage compliance training."
  },
  "corporate-health/billing": {
    "title": "Group Billing",
    "description": "Corporate group billing and invoices."
  },
  "corporate-health/camps": {
    "title": "Health Camps",
    "description": "On-site health camps and screenings."
  },
  "corporate-health/checkups": {
    "title": "Health Checkups",
    "description": "Annual health checkups and screenings."
  },
  "corporate-health/clients": {
    "title": "Corporate Clients",
    "description": "Corporate tie-ups and contracts."
  },
  "corporate-health/employee-records": {
    "title": "Employee Health Records",
    "description": "Employee medical histories and profiles."
  },
  "corporate-health/mental-wellness": {
    "title": "Mental Wellness",
    "description": "EAP and mental wellness programs."
  },
  "corporate-health/occupational": {
    "title": "Occupational Health",
    "description": "Workplace health and safety monitoring."
  },
  "corporate-health/pre-employment": {
    "title": "Pre-Employment Screening",
    "description": "Candidate medical fitness screening."
  },
  "corporate-health/reports": {
    "title": "Health Reports",
    "description": "Corporate health analytics and reports."
  },
  "corporate-health/safety-audits": {
    "title": "Safety Audits",
    "description": "Workplace safety audits and compliance."
  },
  "corporate-health/vaccination": {
    "title": "Vaccination Drives",
    "description": "Corporate vaccination campaigns."
  },
  "corporate-health/wellness": {
    "title": "Wellness Programs",
    "description": "Employee wellness and fitness programs."
  },
  "dental/charting": {
    "title": "Dental Charting",
    "description": "Manage dental charts and tooth conditions."
  },
  "dental/endodontics": {
    "title": "Endodontics",
    "description": "Manage root canal treatments."
  },
  "dental/imaging": {
    "title": "Dental Imaging",
    "description": "Manage dental X-rays and imaging."
  },
  "dental/implants": {
    "title": "Dental Implants",
    "description": "Manage dental implant procedures."
  },
  "dental/lab-orders": {
    "title": "Lab Orders",
    "description": "Manage dental lab orders."
  },
  "dental/oral-pathology": {
    "title": "Oral Pathology",
    "description": "Manage oral pathology cases."
  },
  "dental/oral-surgery": {
    "title": "Oral Surgery",
    "description": "Manage oral surgery procedures."
  },
  "dental/orthodontic": {
    "title": "Orthodontic Tracking",
    "description": "Track orthodontic treatments."
  },
  "dental/pediatric": {
    "title": "Pediatric Dentistry",
    "description": "Manage pediatric dental care."
  },
  "dental/periodontics": {
    "title": "Periodontics",
    "description": "Manage gum and periodontal care."
  },
  "dental/prosthodontics": {
    "title": "Prosthodontics",
    "description": "Manage crowns, bridges, and dentures."
  },
  "dental/treatment-plans": {
    "title": "Treatment Plans",
    "description": "Manage dental treatment plans."
  },
  "diagnostics/ct-workflow": {
    "title": "Ct workflow",
    "description": "Diagnostics domain."
  },
  "diagnostics/dicom-viewer": {
    "title": "Dicom viewer",
    "description": "Diagnostics domain."
  },
  "diagnostics/imaging-analytics": {
    "title": "Imaging analytics",
    "description": "Diagnostics domain."
  },
  "diagnostics/interventional-radiology": {
    "title": "Interventional radiology",
    "description": "Diagnostics domain."
  },
  "diagnostics/mammography": {
    "title": "Mammography",
    "description": "Diagnostics domain."
  },
  "diagnostics/mri-workflow": {
    "title": "Mri workflow",
    "description": "Diagnostics domain."
  },
  "diagnostics/nuclear-medicine": {
    "title": "Nuclear medicine",
    "description": "Diagnostics domain."
  },
  "diagnostics/pacs-integration": {
    "title": "Pacs integration",
    "description": "Diagnostics domain."
  },
  "diagnostics/radiologist-worklist": {
    "title": "Radiologist worklist",
    "description": "Diagnostics domain."
  },
  "diagnostics/radiology-scheduling": {
    "title": "Radiology scheduling",
    "description": "Diagnostics domain."
  },
  "diagnostics/tat-monitoring": {
    "title": "Tat monitoring",
    "description": "Diagnostics domain."
  },
  "diagnostics/ultrasound-workflow": {
    "title": "Ultrasound workflow",
    "description": "Diagnostics domain."
  },
  "emergency/ambulance-handoff": {
    "title": "Ambulance Handoff",
    "description": "Manage ambulance to ER patient handoff."
  },
  "emergency/bed-allocation": {
    "title": "Bed Allocation",
    "description": "Allocate emergency beds and resources."
  },
  "emergency/blood-emergency": {
    "title": "Blood Emergency",
    "description": "Manage blood emergency requests and inventory."
  },
  "emergency/equipment": {
    "title": "Equipment",
    "description": "Track emergency equipment and availability."
  },
  "emergency/mass-casualty": {
    "title": "Mass Casualty",
    "description": "Coordinate mass casualty incidents."
  },
  "emergency/medico-legal": {
    "title": "Medico-Legal",
    "description": "Handle medico-legal cases and documentation."
  },
  "emergency/patient-tracking": {
    "title": "Patient Tracking",
    "description": "Track emergency patients through the system."
  },
  "emergency/protocols": {
    "title": "Protocols",
    "description": "Emergency protocols and procedures."
  },
  "emergency/staff-roster": {
    "title": "Staff Roster",
    "description": "Manage emergency department staff roster."
  },
  "emergency/statistics": {
    "title": "Statistics",
    "description": "Emergency department statistics and metrics."
  },
  "emergency/trauma-workflows": {
    "title": "Trauma Workflows",
    "description": "Manage trauma workflows and protocols."
  },
  "emergency/triage": {
    "title": "ER Triage",
    "description": "Triage patients in the emergency department."
  },
  "emr/allergy-alerts": {
    "title": "Allergy Alerts",
    "description": "Track patient allergies and adverse reactions."
  },
  "emr/audit-trails": {
    "title": "Audit Trails",
    "description": "View EMR audit trails and access logs."
  },
  "emr/care-transitions": {
    "title": "Care Transitions",
    "description": "Track patient care transitions and handoffs."
  },
  "emr/clinical-notes": {
    "title": "Clinical Notes",
    "description": "Manage clinical notes and documentation."
  },
  "emr/data-exports": {
    "title": "Data Exports",
    "description": "Manage patient data exports and reports."
  },
  "emr/digital-signatures": {
    "title": "Digital Signatures",
    "description": "Manage digital signatures and document signing."
  },
  "emr/document-versions": {
    "title": "Document Versions",
    "description": "Manage document versioning and history."
  },
  "emr/encounter-summaries": {
    "title": "Encounter Summaries",
    "description": "View and manage patient encounter summaries."
  },
  "emr/immunization-records": {
    "title": "Immunization Records",
    "description": "Track patient vaccinations and immunizations."
  },
  "emr/medication-history": {
    "title": "Medication History",
    "description": "View and manage patient medication history."
  },
  "emr/patient-portals": {
    "title": "Patient Portals",
    "description": "Manage patient portal access and preferences."
  },
  "emr/problem-lists": {
    "title": "Problem Lists",
    "description": "Manage patient problem lists and diagnoses."
  },
  "facilities/equipment-maintenance": {
    "title": "Equipment Maintenance",
    "description": "Description."
  },
  "facilities/fire-safety": {
    "title": "Fire Safety",
    "description": "Description."
  },
  "facilities/landscaping": {
    "title": "Landscaping",
    "description": "Description."
  },
  "facilities/pest-control": {
    "title": "Pest Control",
    "description": "Description."
  },
  "facilities/safety-inspections": {
    "title": "Safety Inspections",
    "description": "Description."
  },
  "facilities/staff-schedules": {
    "title": "Staff Schedules",
    "description": "Description."
  },
  "facilities/visitor-management": {
    "title": "Visitor Management",
    "description": "Description."
  },
  "feedback/complaints": {
    "title": "Complaints",
    "description": "Manage patient complaints and resolutions."
  },
  "feedback/department-ratings": {
    "title": "Department Ratings",
    "description": "View department satisfaction ratings."
  },
  "feedback/doctor-ratings": {
    "title": "Doctor Ratings",
    "description": "View doctor satisfaction ratings."
  },
  "feedback/escalation-workflows": {
    "title": "Escalation Workflows",
    "description": "Configure feedback escalation workflows."
  },
  "feedback/forms": {
    "title": "Feedback Forms",
    "description": "Manage feedback forms and templates."
  },
  "feedback/improvement-tracking": {
    "title": "Improvement Tracking",
    "description": "Track improvement initiatives from feedback."
  },
  "feedback/nps-scores": {
    "title": "NPS Scores",
    "description": "Track Net Promoter Score metrics."
  },
  "feedback/response-management": {
    "title": "Response Management",
    "description": "Manage responses to patient feedback."
  },
  "feedback/satisfaction-reports": {
    "title": "Satisfaction Reports",
    "description": "Generate and view satisfaction reports."
  },
  "feedback/sentiment-analysis": {
    "title": "Sentiment Analysis",
    "description": "Analyze patient feedback sentiment."
  },
  "feedback/survey-responses": {
    "title": "Survey Responses",
    "description": "View and analyze survey responses."
  },
  "feedback/surveys": {
    "title": "Feedback Surveys",
    "description": "Manage patient feedback surveys."
  },
  "group/branding": {
    "title": "White-label Branding",
    "description": "Logo, colors, domain, mobile app."
  },
  "group/dr": {
    "title": "Disaster Recovery",
    "description": "Regional DR, backup, replication."
  },
  "group/hospitals": {
    "title": "Hospital Groups",
    "description": "Multi-hospital admin, user management."
  },
  "group/invoices": {
    "title": "Group Billing",
    "description": "Unified billing, revenue allocation."
  },
  "group/lb": {
    "title": "Load Balancing",
    "description": "Traffic distribution, regional affinity."
  },
  "group/monitoring": {
    "title": "Central Monitoring",
    "description": "Group-wide observability, alerts, SLA."
  },
  "group/onboarding": {
    "title": "Tenant Onboarding",
    "description": "New hospital setup, wizard, templates."
  },
  "group/reports": {
    "title": "Group Reports",
    "description": "Centralized dashboard, consolidated P&L."
  },
  "group/resources": {
    "title": "Shared Resources",
    "description": "Staff sharing, equipment, blood bank."
  },
  "group/security": {
    "title": "Group Security",
    "description": "Group-wide audit, threat detection."
  },
  "group/sharding": {
    "title": "DB Sharding",
    "description": "Tenant-level sharding, migration, cleanup."
  },
  "group/transfers": {
    "title": "Cross-hospital Transfers",
    "description": "Referrals, transfer requests, medical records."
  },
  "home-care/bookings": {
    "title": "Home Care Bookings",
    "description": "Book and manage home care services."
  },
  "home-care/care-plans": {
    "title": "Care Plans",
    "description": "Home care plans and schedules."
  },
  "home-care/caregivers": {
    "title": "Caregivers",
    "description": "Manage assigned caregivers for home patients."
  },
  "home-care/device-rentals": {
    "title": "Device Rentals",
    "description": "Manage medical device rentals for home use."
  },
  "home-care/feedback": {
    "title": "Home Feedback",
    "description": "Patient and caregiver feedback on home care."
  },
  "home-care/incidents": {
    "title": "Home Incidents",
    "description": "Report and manage incidents during home care."
  },
  "home-care/medication-adherence": {
    "title": "Medication Adherence",
    "description": "Track medication adherence for home patients."
  },
  "home-care/medicine-delivery": {
    "title": "Medicine Delivery",
    "description": "Track medicine delivery to patients at home."
  },
  "home-care/nurse-visits": {
    "title": "Nurse Visits",
    "description": "Schedule and track home nurse visits."
  },
  "home-care/readmission-alerts": {
    "title": "Readmission Alerts",
    "description": "Alerts for potential readmission risks."
  },
  "home-care/recovery-tracking": {
    "title": "Recovery Tracking",
    "description": "Monitor patient recovery progress at home."
  },
  "home-care/vitals": {
    "title": "Home Vitals",
    "description": "Remote vital signs monitoring at home."
  },
  "hr/analytics": {
    "title": "HR Analytics",
    "description": "Workforce metrics and insights."
  },
  "hr/attendance": {
    "title": "Attendance",
    "description": "Attendance tracking and leave management."
  },
  "hr/deductions": {
    "title": "Payroll Deductions",
    "description": "Salary deductions and contributions."
  },
  "hr/employees": {
    "title": "Employees",
    "description": "Staff directory and employee master."
  },
  "hr/exit": {
    "title": "Exit & Offboarding",
    "description": "Employee exit and offboarding workflow."
  },
  "hr/leave": {
    "title": "Leave Requests",
    "description": "Leave applications and approvals."
  },
  "hr/payroll": {
    "title": "Payroll",
    "description": "Payroll runs and salary processing."
  },
  "hr/performance": {
    "title": "Performance Reviews",
    "description": "Employee performance and appraisals."
  },
  "hr/recruitment": {
    "title": "Recruitment",
    "description": "Job postings and candidate tracking."
  },
  "hr/shifts": {
    "title": "Shift Roster",
    "description": "Shift scheduling and roster management."
  },
  "hr/skills": {
    "title": "Skill Matrix",
    "description": "Employee skills and certifications."
  },
  "hr/training": {
    "title": "Training",
    "description": "Training records and certifications."
  },
  "insurance-tpa/cashless": {
    "title": "Cashless",
    "description": "Cashless workflow and approvals."
  },
  "insurance-tpa/denials": {
    "title": "Denials",
    "description": "Denial management and appeals."
  },
  "insurance-tpa/documents": {
    "title": "Documents",
    "description": "TPA document management."
  },
  "insurance-tpa/grievances": {
    "title": "Grievances",
    "description": "Patient and provider grievances."
  },
  "insurance-tpa/masters": {
    "title": "TPA Masters",
    "description": "TPA master data and agreements."
  },
  "insurance-tpa/network-hospitals": {
    "title": "Network Hospitals",
    "description": "TPA network hospital directory."
  },
  "insurance-tpa/policies": {
    "title": "Policies",
    "description": "Insurance policy master data."
  },
  "insurance-tpa/reports": {
    "title": "Reports",
    "description": "TPA analytics and reports."
  },
  "labs/external": {
    "title": "External Labs",
    "description": "External lab orders and result integration."
  },
  "labs/pacs": {
    "title": "PACS",
    "description": "Imaging studies and DICOM viewer."
  },
  "launch/alerting": {
    "title": "Alerting Rules",
    "description": "SLO thresholds, on-call routing."
  },
  "launch/chaos": {
    "title": "Chaos Engineering",
    "description": "Fault injection, resilience tests."
  },
  "launch/checklist": {
    "title": "Pilot Checklist",
    "description": "Launch readiness tracker."
  },
  "launch/docs": {
    "title": "Documentation",
    "description": "User guides, API docs, runbooks."
  },
  "launch/e2e": {
    "title": "E2E Testing Suite",
    "description": "Playwright test results, coverage, failures."
  },
  "launch/load-testing": {
    "title": "Load Testing",
    "description": "Concurrency, throughput, error rate."
  },
  "launch/monitoring": {
    "title": "Monitoring Dashboard",
    "description": "Uptime, error rates, latency."
  },
  "launch/performance": {
    "title": "Performance Benchmarking",
    "description": "Core Web Vitals, TTI, API latency."
  },
  "launch/runbook": {
    "title": "Go-live Runbook",
    "description": "Step-by-step deployment, rollback."
  },
  "launch/security": {
    "title": "Security Audit",
    "description": "Findings, remediation, compliance."
  },
  "launch/support": {
    "title": "Support Escalation",
    "description": "L1/L2/L3 routing, war room."
  },
  "launch/training": {
    "title": "Training Materials",
    "description": "Videos, manuals, certification."
  },
  "marketing/analytics": {
    "title": "Marketing Analytics",
    "description": "View marketing performance analytics."
  },
  "marketing/campaigns": {
    "title": "Marketing Campaigns",
    "description": "Manage marketing campaigns and promotions."
  },
  "marketing/email-campaigns": {
    "title": "Email Campaigns",
    "description": "Manage email marketing campaigns."
  },
  "marketing/health-packages": {
    "title": "Health Packages",
    "description": "Manage health packages and promotions."
  },
  "marketing/landing-pages": {
    "title": "Landing Pages",
    "description": "Manage landing pages and conversions."
  },
  "marketing/leads": {
    "title": "Lead Tracking",
    "description": "Track and manage patient leads."
  },
  "marketing/online-widgets": {
    "title": "Online Widgets",
    "description": "Manage online widgets and embeds."
  },
  "marketing/patient-crm": {
    "title": "Patient CRM",
    "description": "Manage patient relationships and lifecycle."
  },
  "marketing/performance": {
    "title": "Performance Tracking",
    "description": "Track marketing performance and ROI."
  },
  "marketing/referral-programs": {
    "title": "Referral Programs",
    "description": "Manage patient referral programs."
  },
  "marketing/referrals": {
    "title": "Referrals",
    "description": "Track referrals and rewards."
  },
  "marketing/social-media": {
    "title": "Social Media",
    "description": "Manage social media posts and campaigns."
  },
  "maternity/anc-visits": {
    "title": "Anc visits",
    "description": "Maternity domain."
  },
  "maternity/antenatal-registration": {
    "title": "Antenatal registration",
    "description": "Maternity domain."
  },
  "maternity/high-risk": {
    "title": "High risk",
    "description": "Maternity domain."
  },
  "maternity/labor-delivery": {
    "title": "Labor delivery",
    "description": "Maternity domain."
  },
  "maternity/lactation-support": {
    "title": "Lactation support",
    "description": "Maternity domain."
  },
  "maternity/neonatal-vitals": {
    "title": "Neonatal vitals",
    "description": "Maternity domain."
  },
  "maternity/newborn-screening": {
    "title": "Newborn screening",
    "description": "Maternity domain."
  },
  "maternity/nicu-admission": {
    "title": "Nicu admission",
    "description": "Maternity domain."
  },
  "maternity/pharmacy": {
    "title": "Pharmacy",
    "description": "Maternity domain."
  },
  "maternity/postpartum-care": {
    "title": "Postpartum care",
    "description": "Maternity domain."
  },
  "maternity/prenatal-diagnostics": {
    "title": "Prenatal diagnostics",
    "description": "Maternity domain."
  },
  "maternity/ward": {
    "title": "Ward",
    "description": "Maternity domain."
  },
  "medical-tourism/accommodation": {
    "title": "Accommodation",
    "description": "Medical tourism accommodation."
  },
  "medical-tourism/agents": {
    "title": "Agents",
    "description": "Medical tourism agents."
  },
  "medical-tourism/billing": {
    "title": "Billing",
    "description": "Medical tourism billing."
  },
  "medical-tourism/caregivers": {
    "title": "Caregivers",
    "description": "Medical tourism caregivers."
  },
  "medical-tourism/feedback": {
    "title": "Feedback",
    "description": "Medical tourism feedback."
  },
  "medical-tourism/insurance": {
    "title": "Insurance",
    "description": "Medical tourism insurance."
  },
  "medical-tourism/interpreters": {
    "title": "Interpreters",
    "description": "Medical tourism interpreters."
  },
  "medical-tourism/packages": {
    "title": "Packages",
    "description": "Medical tourism packages."
  },
  "medical-tourism/patients": {
    "title": "Patients",
    "description": "Medical tourism patients."
  },
  "medical-tourism/reports": {
    "title": "Reports",
    "description": "Medical tourism reports."
  },
  "medical-tourism/transfers": {
    "title": "Transfers",
    "description": "Medical tourism transfers."
  },
  "medical-tourism/visa": {
    "title": "Visa",
    "description": "Medical tourism visa."
  },
  "mental-health/assessments": {
    "title": "Assessments",
    "description": "Mental health domain."
  },
  "mental-health/case-management": {
    "title": "Case management",
    "description": "Mental health domain."
  },
  "mental-health/crisis-intervention": {
    "title": "Crisis intervention",
    "description": "Mental health domain."
  },
  "mental-health/ect-scheduling": {
    "title": "Ect scheduling",
    "description": "Mental health domain."
  },
  "mental-health/family-therapy": {
    "title": "Family therapy",
    "description": "Mental health domain."
  },
  "mental-health/group-therapy": {
    "title": "Group therapy",
    "description": "Mental health domain."
  },
  "mental-health/medication-management": {
    "title": "Medication management",
    "description": "Mental health domain."
  },
  "mental-health/mood-tracking": {
    "title": "Mood tracking",
    "description": "Mental health domain."
  },
  "mental-health/psychological-testing": {
    "title": "Psychological testing",
    "description": "Mental health domain."
  },
  "mental-health/rehab-psychiatry": {
    "title": "Rehab psychiatry",
    "description": "Mental health domain."
  },
  "mental-health/suicide-risk-assessment": {
    "title": "Suicide risk assessment",
    "description": "Mental health domain."
  },
  "mental-health/therapy-notes": {
    "title": "Therapy notes",
    "description": "Mental health domain."
  },
  "mortuary/audit": {
    "title": "Mortuary Audit",
    "description": "Compliance audits and inspections."
  },
  "mortuary/body-release": {
    "title": "Body Release",
    "description": "Release approvals and handover."
  },
  "mortuary/coroner": {
    "title": "Coroner Integration",
    "description": "Inquest and verdict tracking."
  },
  "mortuary/death-certificates": {
    "title": "Death Certificates",
    "description": "Certificate issuance and records."
  },
  "mortuary/forensic": {
    "title": "Forensic Cases",
    "description": "Police cases and custody tracking."
  },
  "mortuary/identification": {
    "title": "Body Identification",
    "description": "Verification and documentation."
  },
  "mortuary/inventory": {
    "title": "Mortuary Inventory",
    "description": "Supplies and equipment tracking."
  },
  "mortuary/organ-donation": {
    "title": "Organ Donation",
    "description": "Donor consent and retrieval tracking."
  },
  "mortuary/post-mortem": {
    "title": "Post-mortem Scheduling",
    "description": "Autopsy scheduling and reports."
  },
  "mortuary/registration": {
    "title": "Mortuary Registration",
    "description": "Deceased admission and tracking."
  },
  "mortuary/reports": {
    "title": "Mortuary Reports",
    "description": "Analytics and compliance reports."
  },
  "mortuary/staff": {
    "title": "Mortuary Staff",
    "description": "Staff records and qualifications."
  },
  "oncology/biopsy-tracking": {
    "title": "Biopsy tracking",
    "description": "Oncology domain."
  },
  "oncology/cancer-registry": {
    "title": "Cancer registry",
    "description": "Oncology domain."
  },
  "oncology/chemo-protocols": {
    "title": "Chemo protocols",
    "description": "Oncology domain."
  },
  "oncology/day-care-chemo": {
    "title": "Day care chemo",
    "description": "Oncology domain."
  },
  "oncology/hormone-therapy": {
    "title": "Hormone therapy",
    "description": "Oncology domain."
  },
  "oncology/immunotherapy": {
    "title": "Immunotherapy",
    "description": "Oncology domain."
  },
  "oncology/palliative-care": {
    "title": "Palliative care",
    "description": "Oncology domain."
  },
  "oncology/pharmacy": {
    "title": "Pharmacy",
    "description": "Oncology domain."
  },
  "oncology/radiation-therapy": {
    "title": "Radiation therapy",
    "description": "Oncology domain."
  },
  "oncology/stem-cell-transplant": {
    "title": "Stem cell transplant",
    "description": "Oncology domain."
  },
  "oncology/supportive-care": {
    "title": "Supportive care",
    "description": "Oncology domain."
  },
  "oncology/tumor-board": {
    "title": "Tumor board",
    "description": "Oncology domain."
  },
  "operations/maintenance": {
    "title": "Equipment Maintenance",
    "description": "PM schedules and breakdown tracking."
  },
  "operations/purchase-orders": {
    "title": "Purchase Orders",
    "description": "PO workflow, GRN, invoicing."
  },
  "operations/scanning": {
    "title": "Barcode Scanning",
    "description": "Inventory, patient ID, specimen tracking."
  },
  "operations/transfers": {
    "title": "Stock Transfers",
    "description": "Inter-hospital stock transfers."
  },
  "operations/vendors": {
    "title": "Vendors",
    "description": "Vendor management and contracts."
  },
  "ophthalmology/cataract-surgery": {
    "title": "Cataract Surgery",
    "description": "Cataract surgery scheduling and outcomes."
  },
  "ophthalmology/contact-lens": {
    "title": "Contact Lens",
    "description": "Contact lens fittings and prescriptions."
  },
  "ophthalmology/cornea-clinic": {
    "title": "Cornea Clinic",
    "description": "Cornea clinic consultations and procedures."
  },
  "ophthalmology/eye-exams": {
    "title": "Eye Exams",
    "description": "Eye examination records and findings."
  },
  "ophthalmology/glaucoma": {
    "title": "Glaucoma Monitoring",
    "description": "Glaucoma patient monitoring and care plans."
  },
  "ophthalmology/iop-monitoring": {
    "title": "IOP Monitoring",
    "description": "Intraocular pressure monitoring records."
  },
  "ophthalmology/low-vision": {
    "title": "Low Vision",
    "description": "Low vision rehabilitation and aids."
  },
  "ophthalmology/oculoplasty": {
    "title": "Oculoplasty",
    "description": "Oculoplastic surgery records and planning."
  },
  "ophthalmology/optical-dispensing": {
    "title": "Optical Dispensing",
    "description": "Glasses and optical dispensing records."
  },
  "ophthalmology/pediatric-eye": {
    "title": "Pediatric Eye",
    "description": "Pediatric ophthalmology examinations."
  },
  "ophthalmology/retinal-imaging": {
    "title": "Retinal Imaging",
    "description": "Retinal scans and imaging reports."
  },
  "ophthalmology/visual-acuity": {
    "title": "Visual Acuity",
    "description": "Visual acuity tests and prescriptions."
  },
  "orthopedics/arthroscopy": {
    "title": "Arthroscopy",
    "description": "Orthopedics module."
  },
  "orthopedics/exams": {
    "title": "Orthopedic Exams",
    "description": "Orthopedics module."
  },
  "orthopedics/fractures": {
    "title": "Fracture Registry",
    "description": "Orthopedics module."
  },
  "orthopedics/imaging": {
    "title": "Orthopedic Imaging",
    "description": "Orthopedics module."
  },
  "orthopedics/joint-replacement": {
    "title": "Joint Replacement",
    "description": "Orthopedics module."
  },
  "orthopedics/orthotics": {
    "title": "Orthotics",
    "description": "Orthopedics module."
  },
  "orthopedics/pediatric": {
    "title": "Pediatric Orthopedics",
    "description": "Orthopedics module."
  },
  "orthopedics/physio": {
    "title": "Physio Integration",
    "description": "Orthopedics module."
  },
  "orthopedics/rehab": {
    "title": "Orthopedic Rehab",
    "description": "Orthopedics module."
  },
  "orthopedics/spine": {
    "title": "Spine Surgery",
    "description": "Orthopedics module."
  },
  "orthopedics/sports-injuries": {
    "title": "Sports Injuries",
    "description": "Orthopedics module."
  },
  "orthopedics/trauma": {
    "title": "Trauma Orthopedics",
    "description": "Orthopedics module."
  },
  "patient-financing/applications": {
    "title": "Applications",
    "description": "Loan application processing."
  },
  "patient-financing/collateral": {
    "title": "Collateral",
    "description": "Collateral and security tracking."
  },
  "patient-financing/credit-bureau": {
    "title": "Credit Bureau",
    "description": "Credit score and bureau reports."
  },
  "patient-financing/eligibility": {
    "title": "Eligibility",
    "description": "Financing eligibility checks."
  },
  "patient-financing/emi-calculations": {
    "title": "EMI Calculations",
    "description": "EMI calculator and amortization."
  },
  "patient-financing/guarantors": {
    "title": "Guarantors",
    "description": "Loan guarantor management."
  },
  "patient-financing/lenders": {
    "title": "Lenders",
    "description": "Financing lenders and partners."
  },
  "patient-financing/loans": {
    "title": "Loans",
    "description": "Patient loan management."
  },
  "patient-financing/npa-tracking": {
    "title": "NPA Tracking",
    "description": "Non-performing asset tracking."
  },
  "patient-financing/repayments": {
    "title": "Repayments",
    "description": "EMI repayment tracking."
  },
  "patient-financing/reports": {
    "title": "Reports",
    "description": "Financing analytics and reports."
  },
  "patient-financing/settlement-offers": {
    "title": "Settlement Offers",
    "description": "Loan settlement and recovery."
  },
  "pediatrics/cardiology": {
    "title": "Cardiology",
    "description": "Pediatrics domain."
  },
  "pediatrics/developmental-milestones": {
    "title": "Developmental milestones",
    "description": "Pediatrics domain."
  },
  "pediatrics/dosing": {
    "title": "Dosing",
    "description": "Pediatrics domain."
  },
  "pediatrics/gastroenterology": {
    "title": "Gastroenterology",
    "description": "Pediatrics domain."
  },
  "pediatrics/growth-charts": {
    "title": "Growth charts",
    "description": "Pediatrics domain."
  },
  "pediatrics/infectious-disease": {
    "title": "Infectious disease",
    "description": "Pediatrics domain."
  },
  "pediatrics/neurology": {
    "title": "Neurology",
    "description": "Pediatrics domain."
  },
  "pediatrics/nutrition": {
    "title": "Nutrition",
    "description": "Pediatrics domain."
  },
  "pediatrics/respiratory": {
    "title": "Respiratory",
    "description": "Pediatrics domain."
  },
  "pediatrics/school-health": {
    "title": "School health",
    "description": "Pediatrics domain."
  },
  "pediatrics/vaccinations": {
    "title": "Vaccinations",
    "description": "Pediatrics domain."
  },
  "pediatrics/well-child-visits": {
    "title": "Well child visits",
    "description": "Pediatrics domain."
  },
  "pharma/interactions": {
    "title": "Drug Interactions",
    "description": "Interaction database and alerts."
  },
  "pharma/prescriptions": {
    "title": "Prescriptions",
    "description": "ePrescribe, pharmacy queue, dispensing."
  },
  "pharma/stock": {
    "title": "Pharmacy Stock",
    "description": "Stock, batches, expiry, formulary."
  },
  "pharmacy-auto/antimicrobial": {
    "title": "Antimicrobial Stewardship",
    "description": "Antimicrobial stewardship tracking."
  },
  "pharmacy-auto/batch": {
    "title": "Batch Processing",
    "description": "Batch preparation tracking."
  },
  "pharmacy-auto/compliance": {
    "title": "Compliance Reporting",
    "description": "Compliance and audit reports."
  },
  "pharmacy-auto/compounding": {
    "title": "Compounding",
    "description": "Compounding batches and formulas."
  },
  "pharmacy-auto/dispensing": {
    "title": "Automated Dispensing",
    "description": "Pharmacy automation dispensing logs."
  },
  "pharmacy-auto/inventory": {
    "title": "Inventory Tracking",
    "description": "Automated inventory management."
  },
  "pharmacy-auto/iv-admixture": {
    "title": "IV Admixture",
    "description": "IV preparation and admixture tracking."
  },
  "pharmacy-auto/narcotics": {
    "title": "Narcotics Control",
    "description": "Controlled substance tracking."
  },
  "pharmacy-auto/operations": {
    "title": "24/7 Operations",
    "description": "Pharmacy shift operations."
  },
  "pharmacy-auto/quality": {
    "title": "Quality Control",
    "description": "QC testing and results."
  },
  "pharmacy-auto/robots": {
    "title": "Robot Integration",
    "description": "Pharmacy robot fleet management."
  },
  "pharmacy-auto/validation": {
    "title": "Prescription Validation",
    "description": "Prescription validation logs."
  },
  "platform/changelog": {
    "title": "Changelog",
    "description": "Platform changelog and releases."
  },
  "platform/deployments": {
    "title": "Deployments",
    "description": "Global deployment tracking."
  },
  "platform/developer-portals": {
    "title": "Developer Portals",
    "description": "Developer portal management."
  },
  "platform/marketplace": {
    "title": "Marketplace",
    "description": "App marketplace."
  },
  "platform/partner-integrations": {
    "title": "Partner Integrations",
    "description": "Partner integration hub."
  },
  "platform/plugins": {
    "title": "Plugins",
    "description": "Plugin architecture."
  },
  "platform/v1-readiness": {
    "title": "V1.0 Readiness",
    "description": "v1.0 launch readiness checklist."
  },
  "portal/analytics": {
    "title": "Portal Analytics",
    "description": "Portal usage and engagement analytics."
  },
  "portal/articles": {
    "title": "Health Articles",
    "description": "Patient-facing health articles."
  },
  "portal/bookings": {
    "title": "Portal Bookings",
    "description": "Online appointment bookings."
  },
  "portal/consents": {
    "title": "Consents",
    "description": "Patient consent management."
  },
  "portal/dependents": {
    "title": "Dependents",
    "description": "Patient dependent management."
  },
  "portal/feedback": {
    "title": "Feedback & Ratings",
    "description": "Patient feedback and ratings."
  },
  "portal/health-timeline": {
    "title": "Health Timeline",
    "description": "Patient health event timeline."
  },
  "portal/lab-notifications": {
    "title": "Lab Notifications",
    "description": "Lab result notifications to patients."
  },
  "portal/payments": {
    "title": "Portal Payments",
    "description": "Online payment transactions."
  },
  "portal/prescriptions": {
    "title": "Prescription Renewals",
    "description": "Online prescription renewal requests."
  },
  "portal/records": {
    "title": "Portal Records",
    "description": "Patient medical records access."
  },
  "portal/registrations": {
    "title": "Portal Registrations",
    "description": "Patient self-registration requests."
  },
  "portal/timeline": {
    "title": "Health Timeline",
    "description": "Patient health journey timeline."
  },
  "quality/accreditation": {
    "title": "Accreditation Docs",
    "description": "Manage accreditation documentation."
  },
  "quality/audits": {
    "title": "Clinical Audits",
    "description": "Manage clinical audit processes."
  },
  "quality/benchmarking": {
    "title": "Benchmarking",
    "description": "Quality benchmarking and comparisons."
  },
  "quality/dashboard": {
    "title": "Quality Dashboards",
    "description": "Quality metrics dashboards."
  },
  "quality/incidents": {
    "title": "Incident Reports",
    "description": "Report and manage incidents."
  },
  "quality/indicators": {
    "title": "Quality Indicators",
    "description": "Track and monitor quality metrics."
  },
  "quality/infection": {
    "title": "Infection Control",
    "description": "Monitor and control infections."
  },
  "quality/medication": {
    "title": "Medication Safety",
    "description": "Track medication safety metrics."
  },
  "quality/nabh": {
    "title": "NABH Checklists",
    "description": "NABH accreditation checklists."
  },
  "quality/peer-review": {
    "title": "Peer Reviews",
    "description": "Manage peer review processes."
  },
  "quality/rca-capa": {
    "title": "RCA & CAPA",
    "description": "Root cause analysis and corrective actions."
  },
  "quality/safety-goals": {
    "title": "Patient Safety Goals",
    "description": "Monitor patient safety objectives."
  },
  "rehabilitation/assessments": {
    "title": "Assessments",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/cardiac-rehab": {
    "title": "Cardiac rehab",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/equipment": {
    "title": "Equipment",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/functional-outcomes": {
    "title": "Functional outcomes",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/home-exercise": {
    "title": "Home exercise",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/neuro-rehab": {
    "title": "Neuro rehab",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/ot-sessions": {
    "title": "Ot sessions",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/prosthetics-orthotics": {
    "title": "Prosthetics orthotics",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/pt-sessions": {
    "title": "Pt sessions",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/speech-therapy": {
    "title": "Speech therapy",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/vocational": {
    "title": "Vocational",
    "description": "Rehabilitation domain."
  },
  "rehabilitation/wheelchair-mobility": {
    "title": "Wheelchair mobility",
    "description": "Rehabilitation domain."
  },
  "research/adverse-events": {
    "title": "Adverse Events",
    "description": "Report and track adverse events in studies."
  },
  "research/analytics": {
    "title": "Research Analytics",
    "description": "Study metrics and research analytics."
  },
  "research/consent": {
    "title": "Informed Consent",
    "description": "Manage informed consent documents and status."
  },
  "research/data-collection": {
    "title": "Data Collection",
    "description": "Manage study data collection and verification."
  },
  "research/ethics": {
    "title": "Ethics Approval",
    "description": "Track ethics committee approvals and renewals."
  },
  "research/grants": {
    "title": "Grants",
    "description": "Track research grants and funding."
  },
  "research/participants": {
    "title": "Research Participants",
    "description": "Track study participants and enrollment."
  },
  "research/protocols": {
    "title": "Protocols",
    "description": "Manage study protocols and amendments."
  },
  "research/publications": {
    "title": "Publications",
    "description": "Manage research publications and citations."
  },
  "research/randomization": {
    "title": "Randomization",
    "description": "Manage patient randomization and arm assignments."
  },
  "research/regulatory": {
    "title": "Regulatory Submissions",
    "description": "Track regulatory submissions and approvals."
  },
  "research/studies": {
    "title": "Research Studies",
    "description": "Manage clinical trials and research studies."
  },
  "scale/alerting": {
    "title": "Alerting Rules",
    "description": "Manage alerting rules and notifications."
  },
  "scale/api-gateway": {
    "title": "API Gateway",
    "description": "Manage API gateway routes and policies."
  },
  "scale/auto-scaling": {
    "title": "Auto Scaling",
    "description": "Manage auto scaling policies."
  },
  "scale/backup-jobs": {
    "title": "Backup Jobs",
    "description": "Manage backup jobs and schedules."
  },
  "scale/disaster-recovery": {
    "title": "Disaster Recovery",
    "description": "Manage disaster recovery plans."
  },
  "scale/feature-flags": {
    "title": "Feature Flags",
    "description": "Manage feature flags and rollouts."
  },
  "scale/load-balancing": {
    "title": "Load Balancing",
    "description": "Manage load balancing rules."
  },
  "scale/monitoring": {
    "title": "Monitoring Metrics",
    "description": "View infrastructure monitoring metrics."
  },
  "scale/rate-limits": {
    "title": "Rate Limits",
    "description": "Manage API rate limiting rules."
  },
  "scale/sso": {
    "title": "SSO Configurations",
    "description": "Manage single sign-on integrations."
  },
  "scale/tenant-quotas": {
    "title": "Tenant Quotas",
    "description": "Manage tenant resource quotas and limits."
  },
  "scale/webhooks": {
    "title": "Webhooks",
    "description": "Manage webhook integrations."
  },
  "supply-chain/analytics": {
    "title": "Analytics",
    "description": "Supply chain management."
  },
  "supply-chain/assets": {
    "title": "Assets",
    "description": "Supply chain management."
  },
  "supply-chain/audits": {
    "title": "Audits",
    "description": "Supply chain management."
  },
  "supply-chain/consumption": {
    "title": "Consumption",
    "description": "Supply chain management."
  },
  "supply-chain/expiry": {
    "title": "Expiry",
    "description": "Supply chain management."
  },
  "supply-chain/indent": {
    "title": "Indent",
    "description": "Supply chain management."
  },
  "supply-chain/receipt": {
    "title": "Receipt",
    "description": "Supply chain management."
  },
  "supply-chain/valuation": {
    "title": "Valuation",
    "description": "Supply chain management."
  },
  "telemedicine/billing": {
    "title": "Telemedicine Billing",
    "description": "Billing and payments for telemedicine services."
  },
  "telemedicine/caregivers": {
    "title": "Caregiver Connect",
    "description": "Caregiver communication and coordination."
  },
  "telemedicine/consultations": {
    "title": "Telemedicine Consultations",
    "description": "Video consultations and virtual visits."
  },
  "telemedicine/icu-sessions": {
    "title": "Tele-ICU Sessions",
    "description": "Remote ICU monitoring and consultations."
  },
  "telemedicine/monitoring": {
    "title": "Remote Monitoring",
    "description": "Remote patient monitoring and alerts."
  },
  "telemedicine/prescriptions": {
    "title": "Telemedicine Prescriptions",
    "description": "Digital prescriptions from teleconsultations."
  },
  "telemedicine/recordings": {
    "title": "Consultation Recordings",
    "description": "Recorded telemedicine consultations."
  },
  "telemedicine/referrals": {
    "title": "Digital Referrals",
    "description": "Telemedicine referrals and transfers."
  },
  "telemedicine/schedules": {
    "title": "Telemedicine Schedules",
    "description": "Schedule and manage telemedicine appointments."
  },
  "telemedicine/soap-notes": {
    "title": "SOAP Notes",
    "description": "Digital SOAP notes from teleconsultations."
  },
  "telemedicine/virtual-wards": {
    "title": "Virtual Wards",
    "description": "Virtual ward management and patient tracking."
  },
  "telemedicine/vitals": {
    "title": "Remote Vitals",
    "description": "Remote vital signs monitoring."
  },
  "waste-cssd/autoclave": {
    "title": "Autoclave Monitoring",
    "description": "Autoclave performance and maintenance."
  },
  "waste-cssd/bio-waste": {
    "title": "Bio-waste Tracking",
    "description": "Waste collection and disposal tracking."
  },
  "waste-cssd/cssd-workflow": {
    "title": "CSSD Workflow",
    "description": "Instrument cleaning and sterilization workflow."
  },
  "waste-cssd/disposal-vendors": {
    "title": "Disposal Vendors",
    "description": "Vendor contracts and compliance."
  },
  "waste-cssd/incinerator": {
    "title": "Incinerator Log",
    "description": "Burn records and emission tracking."
  },
  "waste-cssd/instrument-trace": {
    "title": "Instrument Traceability",
    "description": "Instrument tracking and usage history."
  },
  "waste-cssd/quality-control": {
    "title": "CSSD Quality Control",
    "description": "Quality testing and validation records."
  },
  "waste-cssd/reports": {
    "title": "Waste Reports",
    "description": "Compliance and analytics reports."
  },
  "waste-cssd/segregation-audit": {
    "title": "Segregation Audit",
    "description": "Waste segregation compliance audits."
  },
  "waste-cssd/sterility-indicators": {
    "title": "Sterility Indicators",
    "description": "Biological and chemical indicator tracking."
  },
  "waste-cssd/sterilization": {
    "title": "Sterilization Tracking",
    "description": "Autoclave cycles and parameter tracking."
  },
  "waste-cssd/training": {
    "title": "CSSD Staff Training",
    "description": "Training records and competency assessments."
  }
};

/**
 * Server function returning the full placeholder catalog. The catalog is
 * server-only: the data constant above never ships in the client bundle —
 * only the RPC stub returned by `createServerFn` is exposed to the client.
 *
 * Future migrations (DB, CMS, config service) only need to replace the
 * handler body; the loader contract is stable.
 */
export const listProviderPlaceholdersServerFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<Record<string, ProviderPlaceholderRoute>> => {
    return PROVIDER_PLACEHOLDER_CATALOG;
  },
);
