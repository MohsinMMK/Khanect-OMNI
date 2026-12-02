package inpatient

import (
	"context"
	"database/sql"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"

	"backend/rbac"
)

// ── 01 Mortuary Registration ───────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-registration auth
func (s *Service) ListMortuaryRegistration(ctx context.Context) (*MortuaryRegistrationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, deceased_name, age, gender, date_of_death, time_of_death, place_of_death, cause_of_death, body_received_at, received_by, next_of_kin_name, next_of_kin_phone, next_of_kin_relation, police_case_number, is_forensic_case, status, created_at, updated_at FROM mortuary_registration WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mortuary registration"}
	}
	defer rows.Close()
	var items []MortuaryRegistration
	for rows.Next() {
		var i MortuaryRegistration
		var a sql.Null[int]
		var g, pod, cod sql.Null[string]
		var dod, tod, bra sql.Null[time.Time]
		var rb sql.Null[uuid.UUID]
		var nokn, nokp, nokr, pcn sql.Null[string]
		var ifc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.DeceasedName, &a, &g, &dod, &tod, &pod, &cod, &bra, &rb, &nokn, &nokp, &nokr, &pcn, &ifc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mortuary registration"}
		}
		if a.Valid {
			i.Age = &a.V
		}
		if g.Valid {
			i.Gender = &g.V
		}
		if dod.Valid {
			i.DateOfDeath = &dod.V
		}
		if tod.Valid {
			i.TimeOfDeath = &tod.V
		}
		if pod.Valid {
			i.PlaceOfDeath = &pod.V
		}
		if cod.Valid {
			i.CauseOfDeath = &cod.V
		}
		if bra.Valid {
			i.BodyReceivedAt = &bra.V
		}
		if rb.Valid {
			i.ReceivedBy = &rb.V
		}
		if nokn.Valid {
			i.NextOfKinName = &nokn.V
		}
		if nokp.Valid {
			i.NextOfKinPhone = &nokp.V
		}
		if nokr.Valid {
			i.NextOfKinRelation = &nokr.V
		}
		if pcn.Valid {
			i.PoliceCaseNumber = &pcn.V
		}
		if ifc.Valid {
			i.IsForensicCase = &ifc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mortuary registration"}
	}
	return &MortuaryRegistrationListResponse{Data: items}, nil
}

// ── 02 Body Identification ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-identification auth
func (s *Service) ListMortuaryIdentification(ctx context.Context) (*MortuaryIdentificationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, identified_by, identification_date, id_document_type, id_document_number, identification_method, witness_name, witness_phone, police_officer_name, police_station, status, created_at, updated_at FROM mortuary_identification WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list body identification"}
	}
	defer rows.Close()
	var items []MortuaryIdentification
	for rows.Next() {
		var i MortuaryIdentification
		var rid sql.Null[uuid.UUID]
		var ib, idt, idn, im, wn, wp, pon, ps sql.Null[string]
		var id sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &ib, &id, &idt, &idn, &im, &wn, &wp, &pon, &ps, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan body identification"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if ib.Valid {
			i.IdentifiedBy = &ib.V
		}
		if id.Valid {
			i.IdentificationDate = &id.V
		}
		if idt.Valid {
			i.IDDocumentType = &idt.V
		}
		if idn.Valid {
			i.IDDocumentNumber = &idn.V
		}
		if im.Valid {
			i.IdentificationMethod = &im.V
		}
		if wn.Valid {
			i.WitnessName = &wn.V
		}
		if wp.Valid {
			i.WitnessPhone = &wp.V
		}
		if pon.Valid {
			i.PoliceOfficerName = &pon.V
		}
		if ps.Valid {
			i.PoliceStation = &ps.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate body identification"}
	}
	return &MortuaryIdentificationListResponse{Data: items}, nil
}

// ── 03 Post-mortem Scheduling ──────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-post-mortem auth
func (s *Service) ListMortuaryPostMortem(ctx context.Context) (*MortuaryPostMortemListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, scheduled_date, doctor_id, assistant_doctor_id, mortuary_number, examination_type, findings_summary, cause_of_death_confirmed, samples_collected, report_issued, report_date, status, created_at, updated_at FROM mortuary_post_mortem WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list post-mortem"}
	}
	defer rows.Close()
	var items []MortuaryPostMortem
	for rows.Next() {
		var i MortuaryPostMortem
		var rid, did, adid sql.Null[uuid.UUID]
		var sd, rd sql.Null[time.Time]
		var mn, et, fs, codc sql.Null[string]
		var ri sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &sd, &did, &adid, &mn, &et, &fs, &codc, &i.SamplesCollected, &ri, &rd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan post-mortem"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if sd.Valid {
			i.ScheduledDate = &sd.V
		}
		if did.Valid {
			i.DoctorID = &did.V
		}
		if adid.Valid {
			i.AssistantDoctorID = &adid.V
		}
		if mn.Valid {
			i.MortuaryNumber = &mn.V
		}
		if et.Valid {
			i.ExaminationType = &et.V
		}
		if fs.Valid {
			i.FindingsSummary = &fs.V
		}
		if codc.Valid {
			i.CauseOfDeathConfirmed = &codc.V
		}
		if ri.Valid {
			i.ReportIssued = &ri.V
		}
		if rd.Valid {
			i.ReportDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate post-mortem"}
	}
	return &MortuaryPostMortemListResponse{Data: items}, nil
}

// ── 04 Forensic Cases ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-forensic auth
func (s *Service) ListMortuaryForensic(ctx context.Context) (*MortuaryForensicListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, case_number, fir_number, police_station, investigating_officer, officer_phone, crime_type, crime_location, custody_from, custody_to, court_orders, exhibit_items, status, created_at, updated_at FROM mortuary_forensic WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list forensic cases"}
	}
	defer rows.Close()
	var items []MortuaryForensic
	for rows.Next() {
		var i MortuaryForensic
		var rid sql.Null[uuid.UUID]
		var fir, ps, io, op, ct, cl sql.Null[string]
		var cf, ct2 sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &i.CaseNumber, &fir, &ps, &io, &op, &ct, &cl, &cf, &ct2, &i.CourtOrders, &i.ExhibitItems, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan forensic case"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if fir.Valid {
			i.FIRNumber = &fir.V
		}
		if ps.Valid {
			i.PoliceStation = &ps.V
		}
		if io.Valid {
			i.InvestigatingOfficer = &io.V
		}
		if op.Valid {
			i.OfficerPhone = &op.V
		}
		if ct.Valid {
			i.CrimeType = &ct.V
		}
		if cl.Valid {
			i.CrimeLocation = &cl.V
		}
		if cf.Valid {
			i.CustodyFrom = &cf.V
		}
		if ct2.Valid {
			i.CustodyTo = &ct2.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate forensic cases"}
	}
	return &MortuaryForensicListResponse{Data: items}, nil
}

// ── 05 Organ Donation ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-organ-donation auth
func (s *Service) ListMortuaryOrganDonation(ctx context.Context) (*MortuaryOrganDonationListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, donor_consent, consent_document_url, next_of_kin_consent, organs_donated, recipient_hospital, transplant_coordinator, retrieval_team, retrieval_time, preservation_method, status, created_at, updated_at FROM mortuary_organ_donation WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list organ donation"}
	}
	defer rows.Close()
	var items []MortuaryOrganDonation
	for rows.Next() {
		var i MortuaryOrganDonation
		var rid sql.Null[uuid.UUID]
		var dc, nokc sql.Null[bool]
		var cdu, rh, tc, rt, pm sql.Null[string]
		var rt2 sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &dc, &cdu, &nokc, &i.OrgansDonated, &rh, &tc, &rt, &rt2, &pm, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan organ donation"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if dc.Valid {
			i.DonorConsent = &dc.V
		}
		if cdu.Valid {
			i.ConsentDocumentURL = &cdu.V
		}
		if nokc.Valid {
			i.NextOfKinConsent = &nokc.V
		}
		if rh.Valid {
			i.RecipientHospital = &rh.V
		}
		if tc.Valid {
			i.TransplantCoordinator = &tc.V
		}
		if rt.Valid {
			i.RetrievalTeam = &rt.V
		}
		if rt2.Valid {
			i.RetrievalTime = &rt2.V
		}
		if pm.Valid {
			i.PreservationMethod = &pm.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate organ donation"}
	}
	return &MortuaryOrganDonationListResponse{Data: items}, nil
}

// ── 06 Death Certificates ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-death-certificate auth
func (s *Service) ListMortuaryDeathCertificate(ctx context.Context) (*MortuaryDeathCertificateListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, certificate_number, issue_date, issued_by, cause_of_death_line_1, cause_of_death_line_2, manner_of_death, place_of_death, informant_name, informant_relation, informant_address, is_delayed_registration, delay_reason, status, created_at, updated_at FROM mortuary_death_certificate WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list death certificates"}
	}
	defer rows.Close()
	var items []MortuaryDeathCertificate
	for rows.Next() {
		var i MortuaryDeathCertificate
		var rid, ib sql.Null[uuid.UUID]
		var cn sql.Null[string]
		var id sql.Null[time.Time]
		var cod1, cod2, mod, pod, in, ir, ia, dr sql.Null[string]
		var idr sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &cn, &id, &ib, &cod1, &cod2, &mod, &pod, &in, &ir, &ia, &idr, &dr, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan death certificate"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if cn.Valid {
			i.CertificateNumber = &cn.V
		}
		if id.Valid {
			i.IssueDate = &id.V
		}
		if ib.Valid {
			i.IssuedBy = &ib.V
		}
		if cod1.Valid {
			i.CauseOfDeathLine1 = &cod1.V
		}
		if cod2.Valid {
			i.CauseOfDeathLine2 = &cod2.V
		}
		if mod.Valid {
			i.MannerOfDeath = &mod.V
		}
		if pod.Valid {
			i.PlaceOfDeath = &pod.V
		}
		if in.Valid {
			i.InformantName = &in.V
		}
		if ir.Valid {
			i.InformantRelation = &ir.V
		}
		if ia.Valid {
			i.InformantAddress = &ia.V
		}
		if idr.Valid {
			i.IsDelayedRegistration = &idr.V
		}
		if dr.Valid {
			i.DelayReason = &dr.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate death certificates"}
	}
	return &MortuaryDeathCertificateListResponse{Data: items}, nil
}

// ── 07 Coroner Integration ─────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-coroner auth
func (s *Service) ListMortuaryCoroner(ctx context.Context) (*MortuaryCoronerListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, coroner_name, coroner_jurisdiction, inquest_ordered, inquest_date, inquest_findings, verdict, recommendations, body_release_approved, release_date, status, created_at, updated_at FROM mortuary_coroner WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list coroner records"}
	}
	defer rows.Close()
	var items []MortuaryCoroner
	for rows.Next() {
		var i MortuaryCoroner
		var rid sql.Null[uuid.UUID]
		var cn, cj, v sql.Null[string]
		var io sql.Null[bool]
		var id, rd sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &cn, &cj, &io, &id, &i.InquestFindings, &v, &i.Recommendations, &i.BodyReleaseApproved, &rd, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan coroner record"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if cn.Valid {
			i.CoronerName = &cn.V
		}
		if cj.Valid {
			i.CoronerJurisdiction = &cj.V
		}
		if io.Valid {
			i.InquestOrdered = &io.V
		}
		if id.Valid {
			i.InquestDate = &id.V
		}
		if v.Valid {
			i.Verdict = &v.V
		}
		if rd.Valid {
			i.ReleaseDate = &rd.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate coroner records"}
	}
	return &MortuaryCoronerListResponse{Data: items}, nil
}

// ── 08 Body Release ────────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-body-release auth
func (s *Service) ListMortuaryBodyRelease(ctx context.Context) (*MortuaryBodyReleaseListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, registration_id, released_to_name, released_to_relation, released_to_id_type, released_to_id_number, release_date, released_by, transport_arranged, transport_provider, destination, handover_signature_url, status, created_at, updated_at FROM mortuary_body_release WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list body releases"}
	}
	defer rows.Close()
	var items []MortuaryBodyRelease
	for rows.Next() {
		var i MortuaryBodyRelease
		var rid, rb sql.Null[uuid.UUID]
		var rtr, rit, rin, tp, d, hsu sql.Null[string]
		var rd sql.Null[time.Time]
		var ta sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &rid, &i.ReleasedToName, &rtr, &rit, &rin, &rd, &rb, &ta, &tp, &d, &hsu, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan body release"}
		}
		if rid.Valid {
			i.RegistrationID = &rid.V
		}
		if rtr.Valid {
			i.ReleasedToRelation = &rtr.V
		}
		if rit.Valid {
			i.ReleasedToIDType = &rit.V
		}
		if rin.Valid {
			i.ReleasedToIDNumber = &rin.V
		}
		if rd.Valid {
			i.ReleaseDate = &rd.V
		}
		if rb.Valid {
			i.ReleasedBy = &rb.V
		}
		if ta.Valid {
			i.TransportArranged = &ta.V
		}
		if tp.Valid {
			i.TransportProvider = &tp.V
		}
		if d.Valid {
			i.Destination = &d.V
		}
		if hsu.Valid {
			i.HandoverSignatureURL = &hsu.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate body releases"}
	}
	return &MortuaryBodyReleaseListResponse{Data: items}, nil
}

// ── 09 Mortuary Inventory ──────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-inventory auth
func (s *Service) ListMortuaryInventory(ctx context.Context) (*MortuaryInventoryListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, item_name, item_category, quantity, unit, storage_location, expiry_date, reorder_level, supplier, status, created_at, updated_at FROM mortuary_inventory WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mortuary inventory"}
	}
	defer rows.Close()
	var items []MortuaryInventory
	for rows.Next() {
		var i MortuaryInventory
		var ic, u, sl, s sql.Null[string]
		var q, rl sql.Null[int]
		var ed sql.Null[time.Time]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ItemName, &ic, &q, &u, &sl, &ed, &rl, &s, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mortuary inventory"}
		}
		if ic.Valid {
			i.ItemCategory = &ic.V
		}
		if q.Valid {
			i.Quantity = &q.V
		}
		if u.Valid {
			i.Unit = &u.V
		}
		if sl.Valid {
			i.StorageLocation = &sl.V
		}
		if ed.Valid {
			i.ExpiryDate = &ed.V
		}
		if rl.Valid {
			i.ReorderLevel = &rl.V
		}
		if s.Valid {
			i.Supplier = &s.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mortuary inventory"}
	}
	return &MortuaryInventoryListResponse{Data: items}, nil
}

// ── 10 Mortuary Staff ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-staff auth
func (s *Service) ListMortuaryStaff(ctx context.Context) (*MortuaryStaffListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, staff_id, staff_name, designation, qualification, license_number, license_expiry, shift, contact_number, is_on_call, status, created_at, updated_at FROM mortuary_staff WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mortuary staff"}
	}
	defer rows.Close()
	var items []MortuaryStaff
	for rows.Next() {
		var i MortuaryStaff
		var sid sql.Null[uuid.UUID]
		var d, q, ln, s, cn sql.Null[string]
		var le sql.Null[time.Time]
		var ioc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &sid, &i.StaffName, &d, &q, &ln, &le, &s, &cn, &ioc, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mortuary staff"}
		}
		if sid.Valid {
			i.StaffID = &sid.V
		}
		if d.Valid {
			i.Designation = &d.V
		}
		if q.Valid {
			i.Qualification = &q.V
		}
		if ln.Valid {
			i.LicenseNumber = &ln.V
		}
		if le.Valid {
			i.LicenseExpiry = &le.V
		}
		if s.Valid {
			i.Shift = &s.V
		}
		if cn.Valid {
			i.ContactNumber = &cn.V
		}
		if ioc.Valid {
			i.IsOnCall = &ioc.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mortuary staff"}
	}
	return &MortuaryStaffListResponse{Data: items}, nil
}

// ── 11 Mortuary Audit ──────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-audit auth
func (s *Service) ListMortuaryAudit(ctx context.Context) (*MortuaryAuditListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, audit_date, auditor, bodies_count, bodies_verified, discrepancies_found, corrective_actions, temperature_check, hygiene_check, security_check, next_audit_due, status, created_at, updated_at FROM mortuary_audit WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mortuary audits"}
	}
	defer rows.Close()
	var items []MortuaryAudit
	for rows.Next() {
		var i MortuaryAudit
		var ad, nad sql.Null[time.Time]
		var a sql.Null[string]
		var bc, bv sql.Null[int]
		var tc, hc, sc sql.Null[bool]
		if err := rows.Scan(&i.ID, &i.TenantID, &ad, &a, &bc, &bv, &i.DiscrepanciesFound, &i.CorrectiveActions, &tc, &hc, &sc, &nad, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mortuary audit"}
		}
		if ad.Valid {
			i.AuditDate = &ad.V
		}
		if a.Valid {
			i.Auditor = &a.V
		}
		if bc.Valid {
			i.BodiesCount = &bc.V
		}
		if bv.Valid {
			i.BodiesVerified = &bv.V
		}
		if tc.Valid {
			i.TemperatureCheck = &tc.V
		}
		if hc.Valid {
			i.HygieneCheck = &hc.V
		}
		if sc.Valid {
			i.SecurityCheck = &sc.V
		}
		if nad.Valid {
			i.NextAuditDue = &nad.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mortuary audits"}
	}
	return &MortuaryAuditListResponse{Data: items}, nil
}

// ── 12 Mortuary Reports ────────────────────────────────────────────

//encore:api method=GET path=/inpatient/mortuary-reports auth
func (s *Service) ListMortuaryReports(ctx context.Context) (*MortuaryReportsListResponse, error) {
	tenantID, err := requireTenant(ctx)
	if err != nil {
		return nil, err
	}
	if err := rbac.NewChecker().Require(getRole(ctx), rbac.PermRecordView); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: err.Error()}
	}
	rows, err := s.db.Query(ctx, `SELECT id, tenant_id, report_name, report_period, total_admissions, total_releases, forensic_cases, organ_donations, pending_post_mortems, average_stay_hours, compliance_score, findings, recommendations, generated_by, status, created_at, updated_at FROM mortuary_reports WHERE tenant_id = $1 ORDER BY created_at DESC`, tenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list mortuary reports"}
	}
	defer rows.Close()
	var items []MortuaryReports
	for rows.Next() {
		var i MortuaryReports
		var rp sql.Null[string]
		var ta, tr, fc, od, ppm, ash sql.Null[int]
		var cs sql.Null[float64]
		var gb sql.Null[uuid.UUID]
		if err := rows.Scan(&i.ID, &i.TenantID, &i.ReportName, &rp, &ta, &tr, &fc, &od, &ppm, &ash, &cs, &i.Findings, &i.Recommendations, &gb, &i.Status, &i.CreatedAt, &i.UpdatedAt); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to scan mortuary report"}
		}
		if rp.Valid {
			i.ReportPeriod = &rp.V
		}
		if ta.Valid {
			i.TotalAdmissions = &ta.V
		}
		if tr.Valid {
			i.TotalReleases = &tr.V
		}
		if fc.Valid {
			i.ForensicCases = &fc.V
		}
		if od.Valid {
			i.OrganDonations = &od.V
		}
		if ppm.Valid {
			i.PendingPostMortems = &ppm.V
		}
		if ash.Valid {
			i.AverageStayHours = &ash.V
		}
		if cs.Valid {
			i.ComplianceScore = &cs.V
		}
		if gb.Valid {
			i.GeneratedBy = &gb.V
		}
		items = append(items, i)
	}
	if err := rows.Err(); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to iterate mortuary reports"}
	}
	return &MortuaryReportsListResponse{Data: items}, nil
}
