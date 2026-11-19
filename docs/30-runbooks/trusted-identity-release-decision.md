# Trusted identity and revocation release decision

This is a review prerequisite, not a provisioning or deployment instruction. No live records, settings, grants, metadata, sessions, or credentials were changed.

The backend now accepts patient/staff identity only from administrator-controlled signed `app_metadata`. Editable `user_metadata` cannot establish authorization. The confirmed patient-self risk concerns another patient's vitals, labs, and timeline **within the signed tenant**; those queries also require `tenant_id`. Current serving image/revision is unverified. The last successful deployment workflow's source revision predates the patient-ID feature, and does not prove the revision of its promoted image.

## Minimal provisioning decision

Choose an accountable administrator and an explicit set of auth user IDs. For each selected patient account, derive only `patient_id` and `tenant_id` from the authoritative `patients.id`, `patients.user_id`, and `patients.tenant_id` mapping. Require exactly one patient row for the auth user and require its tenant to match the corresponding profile's tenant. Reject missing, duplicate, or mismatched mappings for separate review. Do not read or copy clinical fields, email, names, mutable user metadata, or arbitrary role claims.

The approval should specify the auth user IDs, intended tenant, administrator, and whether the selected administrator-only `app_metadata.patient_id` / `app_metadata.tenant_id` fields may be updated. Preserve all unrelated metadata and existing roles. Staff identity requires a separate authoritative staff-to-user/tenant mapping decision; the signed user subject remains the fallback staff ID in the code.

The patient-on-signup migration creates the patient/profile mapping but does not populate administrator-controlled patient metadata. Therefore the decision must cover **both existing accounts and future signups**: authorize a minimal provisioning hook/service, or approve a separately designed server-side identity lookup. Neither is implemented by this maintenance PR. Patient-self endpoints reject missing trusted patient IDs until this prerequisite is met.

## Revocation and session decision

The account-status lookup is checked for every Encore authentication call. Known revoked, suspended, and inactive profiles remain denied; a failed lookup returns a safe retryable HTTP 503 and no authenticated context. This deliberately makes protected requests unavailable during a profile database outage. Before release, approve that availability tradeoff and verify the profile lookup is reachable in the intended environment using synthetic accounts.

After approved metadata provisioning, selected accounts need new access tokens through the existing refresh/sign-in flow. An old signed token can retain stale app metadata until it expires or is replaced. Explicitly decide whether selected existing sessions require revocation and reauthentication; do not revoke all users or change JWT expiry/key settings by implication. Backend profile-status enforcement is the revocation safeguard, and must not rely on frontend checks.

## Release evidence required

- Confirm the actual serving image digest/revision through an existing read-only connection.
- Approve the minimal provisioning and session scope above, including future signups.
- Pass synthetic active/revoked/outage and patient-self isolation checks with refreshed trusted claims.
- Resolve or explicitly assess the remaining dependency gates and pass backend schema/tests/toolchain vulnerability checks.
- Review and merge the draft PR, then authorize deployment separately. This document authorizes none of those live actions.
