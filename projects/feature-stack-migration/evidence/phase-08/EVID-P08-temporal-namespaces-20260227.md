# Temporal Namespaces and Task Queue Design

> **Phase 08: Redis And Temporal Workflow Platform**  
> **Date:** 2026-02-27  
> **Version:** Temporal 1.22+  
> **Target:** BLR1 DOKS Cluster  
> **Namespace:** temporal

---

## Table of Contents

1. [Namespace Architecture](#namespace-architecture)
2. [Task Queue Naming Conventions](#task-queue-naming-conventions)
3. [Workflow Type Naming](#workflow-type-naming)
4. [Activity Type Naming](#activity-type-naming)
5. [Search Attributes](#search-attributes)
6. [Schedule Configurations](#schedule-configurations)
7. [Namespace Setup Scripts](#namespace-setup-scripts)

---

## Namespace Architecture

### Namespace Overview

| Namespace | Environment | Retention | Archival | Use Case |
|-----------|-------------|-----------|----------|----------|
| `default` | Development | 3 days | Disabled | Local development, unit tests |
| `staging` | Staging | 7 days | Enabled | Integration tests, QA validation |
| `production` | Production | 30 days | Enabled | Main production workflows |
| `production-hipaa` | Production | 90 days | Enabled | PHI-sensitive workflows (HIPAA) |
| `production-billing` | Production | 7 years | Enabled | Financial/audit workflows |

### Namespace Design Rationale

```
┌─────────────────────────────────────────────────────────────────┐
│                      NAMESPACE ISOLATION                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐    │
│  │   default    │     │   staging    │     │  production  │    │
│  │              │     │              │     │              │    │
│  │ • Dev workflows│   │ • QA tests   │     │ • Patient Mgmt│   │
│  │ • Unit tests │     │ • Integration│     │ • Billing     │   │
│  │ • Experiments│     │ • Load tests │     │ • Appointments│   │
│  └──────────────┘     └──────────────┘     └──────────────┘    │
│                                                                 │
│  ┌─────────────────────────┐    ┌─────────────────────────┐    │
│  │   production-hipaa      │    │   production-billing    │    │
│  │                         │    │                         │    │
│  │ • Clinical Orders       │    │ • Invoice Generation    │    │
│  │ • Lab Results           │    │ • Insurance Claims      │    │
│  │ • Medical Records       │    │ • Payment Processing    │    │
│  │ • Care Plans            │    │ • Financial Reports     │    │
│  └─────────────────────────┘    └─────────────────────────┘    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Namespace Isolation Benefits

| Aspect | Isolation Level | Compliance |
|--------|----------------|------------|
| **Data** | Complete separation between namespaces | HIPAA requires PHI isolation |
| **Retention** | Per-namespace retention policies | Financial: 7 years, PHI: 90 days |
| **Access Control** | Namespace-level authorization | Role-based access per department |
| **Archival** | Independent archival destinations | Audit trail separation |
| **Rate Limits** | Per-namespace throttling | Prevent one tenant from impacting others |

---

## Task Queue Naming Conventions

### Naming Pattern

```
{service}-{operation}-{environment}
```

Where:
- **service**: Domain service (billing, clinical, admin, patient, staff)
- **operation**: Specific operation (invoice, order, appointment, report)
- **environment**: Deployment environment (dev, staging, prod)

### Task Queue Registry

#### Billing Service Task Queues

| Task Queue | Purpose | Workflow Types | Priority |
|------------|---------|----------------|----------|
| `billing-invoice-production` | Invoice generation and processing | InvoiceWorkflow, PaymentWorkflow | Normal |
| `billing-claim-production` | Insurance claim processing | ClaimWorkflow, AppealWorkflow | High |
| `billing-reconciliation-production` | Payment reconciliation | ReconciliationWorkflow | Low |
| `billing-report-production` | Financial reporting | ReportWorkflow | Low |

#### Clinical Service Task Queues

| Task Queue | Purpose | Workflow Types | Priority |
|------------|---------|----------------|----------|
| `clinical-order-production` | Lab/imaging orders | OrderWorkflow, ResultWorkflow | High |
| `clinical-prescription-production` | Prescription management | PrescriptionWorkflow | High |
| `clinical-careplan-production` | Care plan coordination | CarePlanWorkflow | Normal |
| `clinical-discharge-production` | Patient discharge | DischargeWorkflow | High |

#### Patient Service Task Queues

| Task Queue | Purpose | Workflow Types | Priority |
|------------|---------|----------------|----------|
| `patient-registration-production` | New patient onboarding | RegistrationWorkflow | Normal |
| `patient-appointment-production` | Appointment booking | BookingWorkflow, ReminderWorkflow | Normal |
| `patient-notification-production` | Patient notifications | NotificationWorkflow | Low |
| `patient-records-production` | Records management | RecordsWorkflow | Normal |

#### Administrative Task Queues

| Task Queue | Purpose | Workflow Types | Priority |
|------------|---------|----------------|----------|
| `admin-user-provision-production` | User provisioning | ProvisionWorkflow | Normal |
| `admin-audit-production` | Audit log processing | AuditWorkflow | Low |
| `admin-report-production` | Administrative reports | AdminReportWorkflow | Low |
| `admin-backup-production` | Data backup workflows | BackupWorkflow | Low |

### Staging Environment Queues

| Task Queue | Purpose |
|------------|---------|
| `billing-invoice-staging` | Invoice workflow testing |
| `clinical-order-staging` | Clinical order testing |
| `patient-appointment-staging` | Booking workflow testing |
| `integration-test-staging` | End-to-end integration tests |

### Task Queue Naming Rules

```yaml
# Valid characters: [a-z0-9-]
# Max length: 256 characters
# Must start with letter
# Must not end with hyphen

# ✅ Good examples:
#   billing-invoice-production
#   clinical-lab-order-production
#   patient-appointment-reminder-production

# ❌ Bad examples:
#   Billing_Invoice_Prod (uppercase and underscores)
#   billing-invoice-production- (ends with hyphen)
#   123-billing (starts with number)
```

### Task Queue Partitions

```yaml
# Dynamic configuration for task queue partitioning
matching.numTaskqueueReadPartitions: 4
matching.numTaskqueueWritePartitions: 4

# Benefits:
# - Improved throughput for high-volume queues
# - Better load distribution
# - Reduced latency during bursts
```

---

## Workflow Type Naming

### Naming Pattern

```
{Domain}{Operation}Workflow
```

Where:
- **Domain**: Business domain (Billing, Clinical, Patient, Admin)
- **Operation**: Specific business operation
- **Suffix**: Always "Workflow"

### Workflow Type Registry

#### Billing Workflows

| Workflow Type | Purpose | Activities | Child Workflows |
|--------------|---------|------------|-----------------|
| `BillingInvoiceWorkflow` | Generate and process invoice | CalculateCharges, ApplyDiscounts, GeneratePDF, SendEmail | PaymentWorkflow |
| `BillingPaymentWorkflow` | Process payment | ValidatePayment, ChargeCard, RecordTransaction, SendReceipt | - |
| `BillingClaimWorkflow` | Insurance claim submission | ValidateClaim, SubmitToInsurance, TrackStatus, HandleResponse | AppealWorkflow |
| `BillingReconciliationWorkflow` | Daily payment reconciliation | FetchTransactions, MatchPayments, IdentifyDiscrepancies, GenerateReport | - |

#### Clinical Workflows

| Workflow Type | Purpose | Activities | Child Workflows |
|--------------|---------|------------|-----------------|
| `ClinicalOrderWorkflow` | Lab/imaging order lifecycle | CreateOrder, SendToLab, TrackProgress, ProcessResults, NotifyProvider | - |
| `ClinicalPrescriptionWorkflow` | Prescription management | ValidatePrescription, CheckInteractions, SubmitToPharmacy, TrackFulfillment | - |
| `ClinicalCarePlanWorkflow` | Care plan coordination | CreatePlan, ScheduleTasks, MonitorProgress, UpdatePlan, AlertProviders | ReminderWorkflow |
| `ClinicalDischargeWorkflow` | Patient discharge process | PrepareSummary, ScheduleFollowUp, SendInstructions, UpdateRecords | - |

#### Patient Workflows

| Workflow Type | Purpose | Activities | Child Workflows |
|--------------|---------|------------|-----------------|
| `PatientRegistrationWorkflow` | New patient onboarding | VerifyIdentity, CheckInsurance, CreateRecords, AssignProvider | WelcomeWorkflow |
| `PatientBookingWorkflow` | Appointment scheduling | CheckAvailability, BookSlot, SendConfirmation, SetReminders | ReminderWorkflow |
| `PatientReminderWorkflow` | Appointment reminders | CalculateReminderTime, SendReminder, TrackResponse, HandleConfirm | - |
| `PatientNotificationWorkflow` | General notifications | BuildMessage, SelectChannel, SendNotification, TrackDelivery | - |

#### Administrative Workflows

| Workflow Type | Purpose | Activities | Child Workflows |
|--------------|---------|------------|-----------------|
| `AdminAuditWorkflow` | Audit log processing | CollectLogs, AnalyzeEvents, DetectAnomalies, GenerateReport | - |
| `AdminReportWorkflow` | Scheduled reporting | GatherData, GenerateReport, DistributeReport, ArchiveReport | - |
| `AdminProvisionWorkflow` | User provisioning | CreateAccount, AssignRoles, SendCredentials, ScheduleTraining | - |
| `AdminBackupWorkflow` | Data backup orchestration | SnapshotDatabase, ExportToS3, VerifyBackup, UpdateCatalog | - |

### Workflow Type Naming Rules

```typescript
// TypeScript SDK example
const WORKFLOW_TYPES = {
  // Billing
  BILLING_INVOICE: 'BillingInvoiceWorkflow',
  BILLING_PAYMENT: 'BillingPaymentWorkflow',
  BILLING_CLAIM: 'BillingClaimWorkflow',
  
  // Clinical
  CLINICAL_ORDER: 'ClinicalOrderWorkflow',
  CLINICAL_PRESCRIPTION: 'ClinicalPrescriptionWorkflow',
  CLINICAL_CARE_PLAN: 'ClinicalCarePlanWorkflow',
  
  // Patient
  PATIENT_REGISTRATION: 'PatientRegistrationWorkflow',
  PATIENT_BOOKING: 'PatientBookingWorkflow',
  PATIENT_REMINDER: 'PatientReminderWorkflow',
  
  // Admin
  ADMIN_AUDIT: 'AdminAuditWorkflow',
  ADMIN_REPORT: 'AdminReportWorkflow',
} as const;

// Usage
await client.workflow.start(WORKFLOW_TYPES.BILLING_INVOICE, {
  taskQueue: 'billing-invoice-production',
  args: [{ invoiceId: 'INV-001' }],
});
```

---

## Activity Type Naming

### Naming Pattern

```
{Action}{Entity}
```

Where:
- **Action**: Verb describing the operation (Create, Update, Send, Validate, etc.)
- **Entity**: Noun describing the target (Invoice, Order, Patient, etc.)

### Activity Type Registry

#### Billing Activities

| Activity Type | Purpose | Retry Policy | Timeout |
|--------------|---------|--------------|---------|
| `CalculateCharges` | Compute billable items | 3 attempts, exponential | 30s |
| `ApplyDiscounts` | Apply insurance/discounts | 3 attempts, exponential | 30s |
| `GenerateInvoicePDF` | Create PDF document | 3 attempts, exponential | 60s |
| `SendInvoiceEmail` | Email invoice to patient | 5 attempts, exponential | 30s |
| `ValidatePaymentMethod` | Check card/bank validity | 3 attempts, exponential | 30s |
| `ChargePayment` | Process payment | 5 attempts, linear | 60s |
| `RecordTransaction` | Save to ledger | 3 attempts, exponential | 30s |
| `SubmitInsuranceClaim` | Send to insurer | 3 attempts, exponential | 120s |
| `FetchClaimStatus` | Check claim status | 3 attempts, exponential | 30s |

#### Clinical Activities

| Activity Type | Purpose | Retry Policy | Timeout |
|--------------|---------|--------------|---------|
| `CreateLabOrder` | Create order in LIS | 3 attempts, exponential | 30s |
| `SendOrderToLab` | Transmit to lab | 3 attempts, exponential | 60s |
| `ReceiveLabResults` | Process incoming results | 3 attempts, exponential | 30s |
| `ValidatePrescription` | Check prescription validity | 3 attempts, exponential | 30s |
| `CheckDrugInteractions` | Interaction screening | 3 attempts, exponential | 30s |
| `SubmitToPharmacy` | Send to pharmacy | 3 attempts, exponential | 60s |
| `CreateCarePlan` | Initialize care plan | 3 attempts, exponential | 30s |
| `ScheduleCareTask` | Add task to schedule | 3 attempts, exponential | 30s |

#### Patient Activities

| Activity Type | Purpose | Retry Policy | Timeout |
|--------------|---------|--------------|---------|
| `VerifyPatientIdentity` | ID verification | 3 attempts, exponential | 60s |
| `CheckInsuranceEligibility` | Insurance check | 3 attempts, exponential | 120s |
| `CreatePatientRecord` | Initialize records | 3 attempts, exponential | 30s |
| `CheckAvailability` | Slot availability | 3 attempts, exponential | 30s |
| `BookAppointment` | Reserve slot | 3 attempts, exponential | 30s |
| `SendConfirmation` | Send booking confirmation | 5 attempts, exponential | 30s |
| `SendReminder` | Appointment reminder | 3 attempts, exponential | 30s |

#### Administrative Activities

| Activity Type | Purpose | Retry Policy | Timeout |
|--------------|---------|--------------|---------|
| `CreateUserAccount` | Provision account | 3 attempts, exponential | 30s |
| `AssignUserRoles` | Set permissions | 3 attempts, exponential | 30s |
| `SendCredentials` | Email credentials | 5 attempts, exponential | 30s |
| `CollectAuditLogs` | Gather log data | 3 attempts, exponential | 60s |
| `GenerateReport` | Create report | 3 attempts, exponential | 300s |
| `SnapshotDatabase` | DB backup | 3 attempts, exponential | 600s |
| `UploadToS3` | Archive to S3 | 3 attempts, exponential | 300s |

### Activity Type Naming Rules

```typescript
// TypeScript SDK example
const ACTIVITY_TYPES = {
  // Billing
  CALCULATE_CHARGES: 'CalculateCharges',
  GENERATE_INVOICE_PDF: 'GenerateInvoicePDF',
  CHARGE_PAYMENT: 'ChargePayment',
  
  // Clinical
  CREATE_LAB_ORDER: 'CreateLabOrder',
  CHECK_DRUG_INTERACTIONS: 'CheckDrugInteractions',
  
  // Patient
  VERIFY_PATIENT_IDENTITY: 'VerifyPatientIdentity',
  BOOK_APPOINTMENT: 'BookAppointment',
  
  // Admin
  CREATE_USER_ACCOUNT: 'CreateUserAccount',
  GENERATE_REPORT: 'GenerateReport',
} as const;

// Implementation
export async function CalculateCharges(input: CalculateChargesInput): Promise<Charges> {
  // Activity implementation
}
```

---

## Search Attributes

### Custom Search Attributes Definition

```yaml
# System search attributes (built-in)
system.searchAttributes:
  - TemporalChangeVersion
  - BinaryChecksums
  - BatcherNamespace
  - BatcherUser

# Custom search attributes for healthcare
system.addSearchAttribute:
  - value:
      # Patient identifiers
      patientId: "Keyword"
      patientMrn: "Keyword"           # Medical Record Number
      
      # Appointment identifiers
      appointmentId: "Keyword"
      appointmentType: "Keyword"
      
      # Hospital/tenant identifiers
      hospitalId: "Keyword"
      departmentId: "Keyword"
      tenantId: "Keyword"
      
      # Workflow categorization
      workflowCategory: "Keyword"     # billing, clinical, admin
      workflowPriority: "Keyword"     # urgent, normal, low
      workflowSource: "Keyword"       # web, mobile, api, scheduled
      
      # Actor tracking
      createdBy: "Keyword"
      assignedTo: "Keyword"
      approvedBy: "Keyword"
      
      # Temporal data
      scheduledTime: "Datetime"
      completedTime: "Datetime"
      dueDate: "Datetime"
      
      # Financial data
      amount: "Double"
      currency: "Keyword"
      paymentStatus: "Keyword"
      
      # Status tracking
      approvalStatus: "Keyword"
      processingStatus: "Keyword"
      
      # Tags
      tags: "KeywordList"
```

### Search Attribute Usage Examples

```typescript
// Start workflow with search attributes
await client.workflow.start(BillingInvoiceWorkflow, {
  taskQueue: 'billing-invoice-production',
  args: [{ invoiceId: 'INV-001' }],
  searchAttributes: {
    patientId: ['PAT-12345'],
    hospitalId: ['HOSP-001'],
    workflowCategory: ['billing'],
    amount: [1250.00],
    scheduledTime: [new Date().toISOString()],
    createdBy: ['user@khanect.io'],
  },
});

// Query workflows by search attributes
const workflows = await client.workflow.list({
  query: `workflowCategory = 'billing' AND hospitalId = 'HOSP-001' AND amount > 1000`,
});

// Update search attributes during workflow execution
workflow.upsertSearchAttributes({
  processingStatus: ['approved'],
  approvedBy: ['admin@khanect.io'],
  completedTime: [new Date().toISOString()],
});
```

### Search Attribute Indexes

```sql
-- Postgres indexes for visibility queries (auto-created by Temporal)
-- For production scale, consider dedicated visibility store

CREATE INDEX idx_visibility_patient ON temporal_visibility 
  USING btree ((search_attributes->>'patientId'));

CREATE INDEX idx_visibility_hospital ON temporal_visibility 
  USING btree ((search_attributes->>'hospitalId'));

CREATE INDEX idx_visibility_category ON temporal_visibility 
  USING btree ((search_attributes->>'workflowCategory'));

CREATE INDEX idx_visibility_scheduled ON temporal visibility 
  USING btree ((search_attributes->>'scheduledTime'));
```

---

## Schedule Configurations

### Schedule Overview

Temporal Schedules enable cron-like recurring workflow execution with advanced features like backfill, jitter, and pause/resume.

### Schedule Definitions

#### Daily Reconciliation Schedule

```yaml
scheduleId: "daily-billing-reconciliation"
spec:
  cronExpressions:
    - "0 2 * * *"  # Daily at 2 AM
  jitter: 300s    # Random delay up to 5 minutes
  timezone: "Asia/Kolkata"
action:
  workflowType: "BillingReconciliationWorkflow"
  taskQueue: "billing-reconciliation-production"
  workflowId: "reconciliation-${scheduleTime}"
  retryPolicy:
    initialInterval: "60s"
    maximumAttempts: 3
policies:
  overlapPolicy: "Skip"
  catchupWindow: "1h"
pauseOnFailure: true
```

#### Hourly Audit Log Processing

```yaml
scheduleId: "hourly-audit-processing"
spec:
  cronExpressions:
    - "0 * * * *"  # Every hour
  timezone: "Asia/Kolkata"
action:
  workflowType: "AdminAuditWorkflow"
  taskQueue: "admin-audit-production"
  workflowId: "audit-${scheduleTime}"
policies:
  overlapPolicy: "BufferOne"
```

#### Daily Backup Schedule

```yaml
scheduleId: "daily-database-backup"
spec:
  cronExpressions:
    - "0 3 * * *"  # Daily at 3 AM
  timezone: "Asia/Kolkata"
action:
  workflowType: "AdminBackupWorkflow"
  taskQueue: "admin-backup-production"
  workflowId: "backup-${scheduleTime}"
  memo:
    backupType: "full"
  searchAttributes:
    workflowCategory: ["admin"]
policies:
  overlapPolicy: "Skip"
  catchupWindow: "24h"
```

#### Appointment Reminder Schedule

```yaml
scheduleId: "appointment-reminders"
spec:
  cronExpressions:
    - "0 9,18 * * *"  # 9 AM and 6 PM daily
  timezone: "Asia/Kolkata"
action:
  workflowType: "PatientReminderWorkflow"
  taskQueue: "patient-notification-production"
  workflowId: "reminders-${scheduleTime}"
  searchAttributes:
    workflowCategory: ["patient"]
policies:
  overlapPolicy: "BufferAll"
```

### Schedule Management via tctl

```bash
# Create a schedule
tctl schedule create \
  --sid "daily-report-generation" \
  --cron "0 8 * * MON" \
  --workflow-type "AdminReportWorkflow" \
  --task-queue "admin-report-production" \
  --overlap-policy Skip

# List schedules
tctl schedule list

# Describe a schedule
tctl schedule describe --sid "daily-billing-reconciliation"

# Pause a schedule
tctl schedule pause --sid "daily-billing-reconciliation" --reason "Maintenance window"

# Resume a schedule
tctl schedule unpause --sid "daily-billing-reconciliation"

# Trigger immediate execution
tctl schedule trigger --sid "daily-billing-reconciliation"

# Update schedule
tctl schedule update \
  --sid "daily-billing-reconciliation" \
  --cron "0 3 * * *"  # Change to 3 AM

# Delete a schedule
tctl schedule delete --sid "daily-billing-reconciliation"

# Backfill missed executions
tctl schedule backfill \
  --sid "daily-billing-reconciliation" \
  --start-time "2026-02-20T00:00:00Z" \
  --end-time "2026-02-25T00:00:00Z"
```

### Schedule Management via SDK

```typescript
import { ScheduleClient } from '@temporalio/client';

const scheduleClient = new ScheduleClient({ connection });

// Create schedule
await scheduleClient.create({
  scheduleId: 'daily-billing-reconciliation',
  spec: {
    cronExpressions: ['0 2 * * *'],
    jitter: '5m',
  },
  action: {
    type: 'startWorkflow',
    workflowType: 'BillingReconciliationWorkflow',
    taskQueue: 'billing-reconciliation-production',
    args: [{ reportDate: new Date() }],
  },
  policies: {
    overlap: ScheduleOverlapPolicy.SKIP,
  },
});

// List schedules
const schedules = await scheduleClient.list();
for await (const schedule of schedules) {
  console.log(schedule.scheduleId, schedule.state);
}

// Handle schedule
await scheduleClient.handle('daily-billing-reconciliation').pause({ reason: 'Maintenance' });
await scheduleClient.handle('daily-billing-reconciliation').unpause();
await scheduleClient.handle('daily-billing-reconciliation').trigger();
await scheduleClient.handle('daily-billing-reconciliation').delete();
```

---

## Namespace Setup Scripts

### Initial Namespace Registration

```bash
#!/bin/bash
# setup-namespaces.sh
# Run after Temporal server deployment

TEMPORAL_SERVER="temporal-frontend:7233"

# default namespace
echo "Creating default namespace..."
tctl --address $TEMPORAL_SERVER namespace register \
  --description "Development namespace" \
  --retention 3 \
  --active-cluster active

# staging namespace
echo "Creating staging namespace..."
tctl --address $TEMPORAL_SERVER namespace register \
  --description "Staging environment" \
  --retention 7 \
  --active-cluster active

# production namespace
echo "Creating production namespace..."
tctl --address $TEMPORAL_SERVER namespace register \
  --description "Production environment" \
  --retention 30 \
  --active-cluster active

# production-hipaa namespace
echo "Creating production-hipaa namespace..."
tctl --address $TEMPORAL_SERVER namespace register \
  --description "HIPAA-compliant production environment" \
  --retention 90 \
  --active-cluster active

# production-billing namespace
echo "Creating production-billing namespace..."
tctl --address $TEMPORAL_SERVER namespace register \
  --description "Financial/Billing workflows - 7 year retention" \
  --retention 2555 \
  --active-cluster active

echo "Namespace setup complete!"
```

### Search Attribute Registration

```bash
#!/bin/bash
# setup-search-attributes.sh

TEMPORAL_SERVER="temporal-frontend:7233"

echo "Registering custom search attributes..."

# Patient identifiers
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name patientId --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name patientMrn --type Keyword

# Hospital identifiers
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name hospitalId --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name departmentId --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name tenantId --type Keyword

# Workflow categorization
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name workflowCategory --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name workflowPriority --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name workflowSource --type Keyword

# Actor tracking
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name createdBy --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name assignedTo --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name approvedBy --type Keyword

# Temporal data
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name scheduledTime --type Datetime
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name completedTime --type Datetime
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name dueDate --type Datetime

# Financial data
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name amount --type Double
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name currency --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name paymentStatus --type Keyword

# Status tracking
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name approvalStatus --type Keyword
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name processingStatus --type Keyword

# Tags
tctl --address $TEMPORAL_SERVER admin cluster add-search-attributes \
  --name tags --type KeywordList

echo "Search attributes registered!"
```

### Verification Script

```bash
#!/bin/bash
# verify-setup.sh

TEMPORAL_SERVER="temporal-frontend:7233"

echo "=== Temporal Setup Verification ==="

echo ""
echo "Namespaces:"
tctl --address $TEMPORAL_SERVER namespace list

echo ""
echo "Search Attributes:"
tctl --address $TEMPORAL_SERVER admin cluster get-search-attributes

echo ""
echo "Cluster Health:"
tctl --address $TEMPORAL_SERVER cluster health

echo ""
echo "Cluster Description:"
tctl --address $TEMPORAL_SERVER cluster describe

echo ""
echo "Schedules:"
tctl --address $TEMPORAL_SERVER schedule list

echo ""
echo "=== Verification Complete ==="
```

---

## Appendix: Quick Reference

### Namespace Commands

| Command | Purpose |
|---------|---------|
| `tctl namespace register` | Create new namespace |
| `tctl namespace list` | List all namespaces |
| `tctl namespace describe` | Show namespace details |
| `tctl namespace update` | Modify namespace settings |
| `tctl namespace delete` | Remove namespace |

### Task Queue Commands

| Command | Purpose |
|---------|---------|
| `tctl taskqueue describe` | Show task queue info |
| `tctl taskqueue list-partition` | List task queue partitions |

### Schedule Commands

| Command | Purpose |
|---------|---------|
| `tctl schedule create` | Create new schedule |
| `tctl schedule list` | List schedules |
| `tctl schedule describe` | Show schedule details |
| `tctl schedule update` | Modify schedule |
| `tctl schedule delete` | Remove schedule |
| `tctl schedule pause/unpause` | Toggle schedule state |
| `tctl schedule trigger` | Manual trigger |
| `tctl schedule backfill` | Backfill missed runs |

---

## References

- [Temporal Namespaces Documentation](https://docs.temporal.io/namespaces)
- [Temporal Task Queues](https://docs.temporal.io/task-queues)
- [Temporal Search Attributes](https://docs.temporal.io/visibility#search-attributes)
- [Temporal Schedules](https://docs.temporal.io/workflows#schedule)
