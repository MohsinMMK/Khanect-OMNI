package agent

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"encore.dev/beta/errs"
	"github.com/google/uuid"
)

type ListToolsRequest struct {
	Category string `json:"category,omitempty"`
	ReadOnly *bool  `json:"read_only,omitempty"`
}

type TriageDepartmentRequest struct {
	Symptoms []string `json:"symptoms"`
	Urgency  string   `json:"urgency,omitempty"`
}

type ListJobsRequest struct {
	Limit int `json:"limit,omitempty"`
}

var defaultAgentService = sync.OnceValues(initService)

func getDefaultAgentService(w http.ResponseWriter) (*Service, bool) {
	service, err := defaultAgentService()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "InternalError", "failed to initialize agent service")
		return nil, false
	}
	return service, true
}

//encore:api public raw method=POST path=/api/ai/query
func QueryAgent(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.QueryAgent(req.Context(), w, req)
}

// QueryAgent handles synchronous compatibility requests.
func (s *Service) QueryAgent(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeDetailError(w, http.StatusUnprocessableEntity, "Authentication required")
		return
	}

	queryReq, ok := parseQueryRequest(w, req)
	if !ok {
		return
	}

	agentName := selectQueryAgentName(queryReq.Context, queryReq.Query)
	runtime := s.queryRuntime
	if runtime == nil {
		runtime = &DeterministicQueryRuntime{}
	}

	response, err := runtime.Generate(ctx, identity, agentName, *queryReq)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "InternalError", "failed to generate agent response")
		return
	}
	writeJSON(w, http.StatusOK, response)
}

//encore:api public raw method=POST path=/api/ai/query/stream
func QueryAgentStream(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.QueryAgentStream(req.Context(), w, req)
}

// QueryAgentStream handles streamed compatibility requests.
func (s *Service) QueryAgentStream(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeDetailError(w, http.StatusUnprocessableEntity, "Authentication required")
		return
	}

	queryReq, ok := parseQueryRequest(w, req)
	if !ok {
		return
	}

	agentName := selectQueryAgentName(queryReq.Context, queryReq.Query)
	runtime := s.queryRuntime
	if runtime == nil {
		runtime = &DeterministicQueryRuntime{}
	}

	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-cache")
	w.Header().Set("Connection", "keep-alive")

	if _, err := runtime.Stream(ctx, identity, agentName, *queryReq, func(chunk StreamChunk) error {
		data, err := json.Marshal(chunk)
		if err != nil {
			return err
		}
		if _, err := fmt.Fprintf(w, "data: %s\n\n", data); err != nil {
			return err
		}
		if flusher, ok := w.(http.Flusher); ok {
			flusher.Flush()
		}
		return nil
	}); err != nil {
		errorChunk, marshalErr := json.Marshal(StreamChunk{
			Type:  "error",
			Error: "failed to generate agent response",
		})
		if marshalErr == nil {
			_, _ = fmt.Fprintf(w, "data: %s\n\n", errorChunk)
		}
	}
	_, _ = io.WriteString(w, "data: [DONE]\n\n")
	if flusher, ok := w.(http.Flusher); ok {
		flusher.Flush()
	}
}

//encore:api public raw method=GET path=/api/ai/tenant
func GetTenantContext(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.GetTenantContext(req.Context(), w, req)
}

// GetTenantContext exposes the resolved AI compatibility identity.
func (s *Service) GetTenantContext(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	_ = req

	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Authentication required")
		return
	}

	writeJSON(w, http.StatusOK, buildTenantResponse(identity))
}

//encore:api public raw method=GET path=/api/ai/tools
func ListAvailableTools(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.ListAvailableTools(req.Context(), w, req)
}

// ListAvailableTools returns the current tool catalog.
func (s *Service) ListAvailableTools(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Authentication required")
		return
	}

	var readOnly *bool
	if rawReadOnly := strings.TrimSpace(req.URL.Query().Get("read_only")); rawReadOnly != "" {
		parsed, parseErr := strconv.ParseBool(rawReadOnly)
		if parseErr != nil {
			writeError(w, http.StatusBadRequest, "ValidationError", "read_only must be a boolean")
			return
		}
		readOnly = &parsed
	}

	category := strings.TrimSpace(req.URL.Query().Get("category"))
	tools := s.toolCatalog.List(NormalizeCompatRole(identity.Role), category, readOnly)

	writeJSON(w, http.StatusOK, ToolsListResponse{
		Tools: tools,
		Total: len(tools),
	})
}

//encore:api public raw method=GET path=/api/ai/tools/categories
func ListToolCategories(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.ListToolCategories(req.Context(), w, req)
}

// ListToolCategories returns the current tool category list.
func (s *Service) ListToolCategories(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	_ = req

	if _, err := resolveIdentity(ctx); err != nil {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Authentication required")
		return
	}

	writeJSON(w, http.StatusOK, s.toolCatalog.Categories())
}

//encore:api public raw method=POST path=/api/ai/safety/check
func CheckContentSafety(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.CheckContentSafety(req.Context(), w, req)
}

// CheckContentSafety evaluates the provided content query parameter.
func (s *Service) CheckContentSafety(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	if _, err := resolveIdentity(ctx); err != nil {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Authentication required")
		return
	}

	content := req.URL.Query().Get("content")
	writeJSON(w, http.StatusOK, DetectSensitiveContent(content))
}

//encore:api public raw method=GET path=/api/ai/admin/stats
func GetServiceStats(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.GetServiceStats(req.Context(), w, req)
}

// GetServiceStats returns aggregate service stats for admins.
func (s *Service) GetServiceStats(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	_ = req

	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Authentication required")
		return
	}
	if NormalizeCompatRole(identity.Role) != CompatRoleAdmin {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Admin role required")
		return
	}

	writeJSON(w, http.StatusOK, buildServiceStatsResponse(s.startedAt, s.toolCatalog, identity))
}

//encore:api public method=POST path=/api/ai/triage/assess
func (s *Service) TriageAssess(ctx context.Context, req *TriageRequest) (*TriageResponse, error) {
	if _, err := resolveIdentity(ctx); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "request is required"}
	}

	started := time.Now()
	response, err := s.triage.Assess(req.Symptoms, req.PatientContextJSON)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}
	response.DepartmentRecommendation = s.triage.RecommendDepartment(req.Symptoms, response.Urgency)
	response.ProcessingTimeMS = float64(time.Since(started).Milliseconds())
	return response, nil
}

//encore:api public method=POST path=/api/ai/triage/department
func (s *Service) TriageDepartment(ctx context.Context, req *TriageDepartmentRequest) (*DepartmentRecommendation, error) {
	if _, err := resolveIdentity(ctx); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil || len(req.Symptoms) == 0 {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "symptoms are required"}
	}

	urgency := req.Urgency
	if urgency == "" {
		urgency = "routine"
	}
	return s.triage.RecommendDepartment(req.Symptoms, urgency), nil
}

//encore:api public method=POST path=/api/ai/booking/slots
func (s *Service) BookingSlots(ctx context.Context, req *SlotsRequest) (*SlotsResponse, error) {
	if _, err := resolveIdentity(ctx); err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "request is required"}
	}

	slots, err := s.appointmentAdapter.GetSlots(ctx, req)
	if err != nil {
		return nil, err
	}

	return &SlotsResponse{
		Slots:      slots,
		Total:      len(slots),
		Department: req.Department,
		Date:       req.Date,
	}, nil
}

//encore:api public method=POST path=/api/ai/booking/create
func (s *Service) BookingCreate(ctx context.Context, req *BookingRequest) (*BookingResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "request is required"}
	}
	if NormalizeCompatRole(identity.Role) != CompatRoleAdmin && req.PatientID != identity.UserID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "can only book appointments for yourself"}
	}

	if boolValue(req.ConfirmationRequired, true) {
		confirmation, response, err := buildCreateBookingConfirmation(identity, req)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to create booking confirmation"}
		}
		if err := s.repo.CreateBookingConfirmation(ctx, confirmation); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to persist booking confirmation"}
		}
		return response, nil
	}

	appt, err := s.appointmentAdapter.Create(ctx, req)
	if err != nil {
		return nil, err
	}
	return buildBookedResponse(appt), nil
}

//encore:api public method=POST path=/api/ai/booking/confirm
func (s *Service) BookingConfirm(ctx context.Context, req *ConfirmationRequest) (*BookingResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil || strings.TrimSpace(req.ConfirmationToken) == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "confirmation_token is required"}
	}

	tenantUUID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid tenant context"}
	}

	var response *BookingResponse
	confirmation, err := s.repo.ResolveBookingConfirmation(ctx, tenantUUID, strings.TrimSpace(req.ConfirmationToken), func(confirmation *BookingConfirmation) (BookingConfirmationStatus, bool, error) {
		if NormalizeCompatRole(identity.Role) != CompatRoleAdmin && confirmation.UserID != identity.UserID {
			return "", false, &errs.Error{Code: errs.PermissionDenied, Message: "can only confirm your own booking requests"}
		}
		if confirmation.Status != BookingConfirmationStatusPending {
			return "", false, &errs.Error{Code: errs.FailedPrecondition, Message: "booking confirmation has already been resolved"}
		}
		if time.Now().UTC().After(confirmation.ExpiresAt) {
			return BookingConfirmationStatusExpired, true, &errs.Error{Code: errs.FailedPrecondition, Message: "booking confirmation has expired"}
		}
		if !boolValue(req.Confirmed, true) {
			response = &BookingResponse{
				Status:  "cancelled",
				Message: "Booking request cancelled.",
			}
			return BookingConfirmationStatusCancelled, true, nil
		}

		executed, err := executeBookingConfirmation(ctx, s.appointmentAdapter, confirmation)
		if err != nil {
			return "", false, err
		}
		response = executed
		return BookingConfirmationStatusConfirmed, true, nil
	})
	if err != nil {
		return nil, err
	}
	if confirmation == nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "booking confirmation not found"}
	}

	return response, nil
}

//encore:api public method=POST path=/api/ai/booking/cancel
func (s *Service) BookingCancel(ctx context.Context, req *CancelBookingRequest) (*BookingResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil || strings.TrimSpace(req.AppointmentID) == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "appointment_id is required"}
	}

	appt, err := s.appointmentAdapter.Get(ctx, req.AppointmentID)
	if err != nil {
		return nil, err
	}
	if NormalizeCompatRole(identity.Role) != CompatRoleAdmin && appt.PatientID.String() != identity.UserID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "can only cancel your own appointments"}
	}

	if err := s.appointmentAdapter.Cancel(ctx, req.AppointmentID); err != nil {
		return nil, err
	}
	return buildCancelledResponse(req.AppointmentID), nil
}

//encore:api public method=POST path=/api/ai/booking/reschedule
func (s *Service) BookingReschedule(ctx context.Context, req *RescheduleRequest) (*BookingResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil || strings.TrimSpace(req.AppointmentID) == "" {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "appointment_id is required"}
	}

	appt, err := s.appointmentAdapter.Get(ctx, req.AppointmentID)
	if err != nil {
		return nil, err
	}
	if NormalizeCompatRole(identity.Role) != CompatRoleAdmin && appt.PatientID.String() != identity.UserID {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "can only reschedule your own appointments"}
	}

	if boolValue(req.ConfirmationRequired, true) {
		confirmation, err := buildRescheduleBookingConfirmation(identity, req)
		if err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to create booking confirmation"}
		}
		if err := s.repo.CreateBookingConfirmation(ctx, confirmation); err != nil {
			return nil, &errs.Error{Code: errs.Internal, Message: "failed to persist booking confirmation"}
		}

		pending := buildPendingBookingResponse(appt.PatientID.String(), req.NewSlot, "Reschedule appointment", confirmation.Token)
		return pending, nil
	}

	updated, err := s.appointmentAdapter.Reschedule(ctx, req)
	if err != nil {
		return nil, err
	}

	return &BookingResponse{
		Status:        "booked",
		AppointmentID: updated.ID.String(),
		Message:       "Appointment rescheduled successfully.",
		Details: &BookingDetails{
			ScheduledAt:     updated.ScheduledAt.Format(time.RFC3339),
			DurationMinutes: updated.DurationMinutes,
			ProviderID:      updated.ProviderID.String(),
		},
	}, nil
}

//encore:api public raw method=GET path=/api/ai/booking/appointments
func BookingList(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.BookingList(req.Context(), w, req)
}

// BookingList returns appointments in the compatibility format.
func (s *Service) BookingList(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Authentication required")
		return
	}

	targetPatient := strings.TrimSpace(req.URL.Query().Get("patient_id"))
	if targetPatient == "" {
		targetPatient = identity.UserID
	}
	if NormalizeCompatRole(identity.Role) != CompatRoleAdmin && targetPatient != identity.UserID {
		writeError(w, http.StatusForbidden, "AuthorizationError", "Can only view your own appointments")
		return
	}

	statuses := []string{"scheduled", "confirmed"}
	if rawStatus := strings.TrimSpace(req.URL.Query().Get("status")); rawStatus != "" {
		statuses = splitCSV(rawStatus)
	}

	response, err := s.appointmentAdapter.ListByPatient(ctx, targetPatient, statuses)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "InternalError", err.Error())
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"appointments": mapAppointmentsForList(response.Data),
		"total":        response.Total,
		"patient_id":   targetPatient,
	})
}

//encore:api public raw method=POST path=/api/ai/booking/retell-webhook
func BookingRetellWebhook(w http.ResponseWriter, req *http.Request) {
	service, ok := getDefaultAgentService(w)
	if !ok {
		return
	}

	service.BookingRetellWebhook(req.Context(), w, req)
}

// BookingRetellWebhook processes Retell webhook actions.
func (s *Service) BookingRetellWebhook(ctx context.Context, w http.ResponseWriter, req *http.Request) {
	payloadBytes, err := io.ReadAll(req.Body)
	if err != nil {
		writeDetailError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}
	defer req.Body.Close()

	signature := req.Header.Get("x-retell-signature")
	if secret := strings.TrimSpace(os.Getenv("RETELL_WEBHOOK_SECRET")); secret != "" {
		verifier := RetellWebhookVerifier{Secret: secret}
		if !verifier.Verify(payloadBytes, signature) {
			writeDetailError(w, http.StatusUnauthorized, "Invalid Retell webhook signature")
			return
		}
	}

	var event map[string]any
	if err := json.Unmarshal(payloadBytes, &event); err != nil {
		writeDetailError(w, http.StatusBadRequest, "Invalid JSON payload")
		return
	}

	mapped := MapRetellEventToBookingAction(event)
	if s.retellDeduplicator.SeenOrMark(mapped.EventID) {
		writeJSON(w, http.StatusOK, map[string]any{
			"status":   "ignored",
			"reason":   "duplicate_event",
			"event_id": mapped.EventID,
		})
		return
	}

	actionCtx := buildRetellContext(ctx, mapped)
	var result map[string]any

	switch mapped.Action {
	case "book":
		slotsReq := &SlotsRequest{
			Department:      mapped.Department,
			Date:            firstNonEmpty(mapped.Date, time.Now().UTC().Format("2006-01-02")),
			DurationMinutes: 30,
		}
		slots, err := s.appointmentAdapter.GetSlots(actionCtx, slotsReq)
		if err != nil {
			writeDetailError(w, http.StatusBadRequest, err.Error())
			return
		}
		if len(slots) == 0 {
			writeDetailError(w, http.StatusBadRequest, "No slots available for booking action")
			return
		}
		bookingReq := &BookingRequest{
			PatientID:            firstNonEmpty(mapped.PatientID, "retell-user"),
			Slot:                 slots[0],
			Reason:               fmt.Sprintf("Retell voice booking (%s)", mapped.Language),
			ConfirmationRequired: boolPtr(false),
		}
		response, err := s.BookingCreate(actionCtx, bookingReq)
		if err != nil {
			writeDetailError(w, http.StatusBadRequest, err.Error())
			return
		}
		result = marshalRetellResult(response)
	case "cancel":
		if strings.TrimSpace(mapped.AppointmentID) == "" {
			writeDetailError(w, http.StatusBadRequest, "appointment_id is required for cancel action")
			return
		}
		cancelReq := &CancelBookingRequest{
			AppointmentID: mapped.AppointmentID,
			Reason:        "Retell cancellation request",
		}
		cancelled, err := s.BookingCancel(actionCtx, cancelReq)
		if err != nil {
			writeDetailError(w, http.StatusBadRequest, err.Error())
			return
		}
		result = bookingResponseMap(cancelled)
	case "reschedule":
		if strings.TrimSpace(mapped.AppointmentID) == "" {
			writeDetailError(w, http.StatusBadRequest, "appointment_id is required for reschedule action")
			return
		}
		if mapped.NewSlot == nil {
			writeDetailError(w, http.StatusBadRequest, "new_slot is required for reschedule action")
			return
		}
		rescheduleReq := &RescheduleRequest{
			AppointmentID:        mapped.AppointmentID,
			NewSlot:              *mapped.NewSlot,
			ConfirmationRequired: boolPtr(false),
		}
		rescheduled, err := s.BookingReschedule(actionCtx, rescheduleReq)
		if err != nil {
			writeDetailError(w, http.StatusBadRequest, err.Error())
			return
		}
		result = bookingResponseMap(rescheduled)
	default:
		response := buildDeterministicQueryResponse("booking_agent", AgentQueryRequest{
			Query: firstNonEmpty(mapped.Transcript, "Booking assistance request"),
		})
		result = map[string]any{
			"status":  "processed",
			"message": response.Content,
		}
	}

	bridgeResult := map[string]any{
		"queued": false,
		"reason": "notification_queue_unavailable",
	}
	if queue := s.notificationQueue; queue != nil {
		bridgeResult = queue.Enqueue(actionCtx, buildRetellNotificationRequest(mapped, result))
	} else {
		dispatcher := s.notificationBridge
		if dispatcher == nil {
			dispatcher = NewHTTPNotificationDispatcher(nil)
		}
		bridgeResult = dispatcher.DispatchRetellBookingConfirmation(actionCtx, buildRetellNotificationRequest(mapped, result))
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"status":              "ok",
		"event_id":            mapped.EventID,
		"action":              mapped.Action,
		"languages_supported": retellLanguages(),
		"result":              result,
		"bridge":              bridgeResult,
	})
}

//encore:api public method=POST path=/api/ai/deep-work
func (s *Service) StartDeepWork(ctx context.Context, req *DeepWorkRequest) (*AgentJob, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}
	if req == nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "request is required"}
	}
	if err := req.Validate(); err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}
	req.Normalize()

	job, step, err := newAgentJob(identity, req)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: err.Error()}
	}

	if err := s.repo.CreateJob(ctx, job); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create agent job"}
	}
	if err := s.repo.AppendStep(ctx, step); err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to create initial job step"}
	}

	return job, nil
}

//encore:api public method=GET path=/api/ai/jobs
func (s *Service) ListJobs(ctx context.Context, req *ListJobsRequest) (*JobsListResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}

	tenantID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid tenant context"}
	}

	limit := 25
	if req != nil && req.Limit > 0 {
		limit = req.Limit
	}

	jobs, err := s.repo.ListJobs(ctx, tenantID, limit)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to list agent jobs"}
	}
	return &JobsListResponse{Jobs: jobs, Total: len(jobs)}, nil
}

//encore:api public method=GET path=/api/ai/jobs/:jobID
func (s *Service) GetJob(ctx context.Context, jobID string) (*AgentJob, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}

	tenantUUID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid tenant context"}
	}
	jobUUID, err := uuid.Parse(jobID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid job id"}
	}

	job, err := s.repo.GetJob(ctx, tenantUUID, jobUUID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch agent job"}
	}
	if job == nil {
		return nil, &errs.Error{Code: errs.NotFound, Message: "agent job not found"}
	}
	return job, nil
}

//encore:api public method=GET path=/api/ai/jobs/:jobID/steps
func (s *Service) GetJobSteps(ctx context.Context, jobID string) (*JobStepsResponse, error) {
	identity, err := resolveIdentity(ctx)
	if err != nil {
		return nil, &errs.Error{Code: errs.PermissionDenied, Message: "authentication required"}
	}

	tenantUUID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid tenant context"}
	}
	jobUUID, err := uuid.Parse(jobID)
	if err != nil {
		return nil, &errs.Error{Code: errs.InvalidArgument, Message: "invalid job id"}
	}

	steps, err := s.repo.GetSteps(ctx, tenantUUID, jobUUID)
	if err != nil {
		return nil, &errs.Error{Code: errs.Internal, Message: "failed to fetch agent job steps"}
	}
	return &JobStepsResponse{Steps: steps, Total: len(steps)}, nil
}

func buildTenantResponse(identity *Identity) *TenantResponse {
	return &TenantResponse{
		TenantID:    identity.TenantID,
		TenantSlug:  identity.TenantSlug,
		TenantName:  identity.TenantName,
		Role:        identity.Role,
		UserID:      identity.UserID,
		Permissions: identity.Permissions,
	}
}

func buildServiceStatsResponse(startedAt time.Time, catalog *ToolCatalog, identity *Identity) *ServiceStatsResponse {
	return &ServiceStatsResponse{
		Service: map[string]any{
			"version":        "1.0.0",
			"uptime_seconds": time.Since(startedAt).Seconds(),
			"total_requests": 0,
			"total_errors":   0,
		},
		Tools: catalog.Stats(),
		Tenant: map[string]any{
			"id":   identity.TenantID,
			"slug": identity.TenantSlug,
		},
	}
}

func newAgentJob(identity *Identity, req *DeepWorkRequest) (*AgentJob, *AgentJobStep, error) {
	tenantUUID, err := uuid.Parse(identity.TenantID)
	if err != nil {
		return nil, nil, fmt.Errorf("tenant id must be a UUID")
	}

	contextJSON := []byte(req.ContextJSON)
	if !json.Valid(contextJSON) {
		return nil, nil, fmt.Errorf("context_json must be valid JSON")
	}

	now := time.Now().UTC()
	jobID := uuid.New()
	job := &AgentJob{
		ID:             jobID,
		TenantID:       tenantUUID,
		UserID:         identity.UserID,
		Status:         JobStatusPending,
		Goal:           req.Goal,
		AgentName:      req.AgentName,
		Context:        contextJSON,
		MaxSteps:       req.MaxSteps,
		StepCount:      0,
		MaxCostCents:   req.MaxCostCents,
		SpentCostCents: 0,
		CreatedAt:      now,
		UpdatedAt:      now,
	}

	stepOutput, err := json.Marshal(map[string]any{
		"goal":       req.Goal,
		"agent_name": req.AgentName,
		"max_steps":  req.MaxSteps,
		"max_cost":   req.MaxCostCents,
		"status":     string(JobStatusPending),
	})
	if err != nil {
		return nil, nil, fmt.Errorf("marshal initial job step: %w", err)
	}

	step := &AgentJobStep{
		ID:        uuid.New(),
		JobID:     jobID,
		TenantID:  tenantUUID,
		StepIndex: 0,
		Phase:     StepPhasePlan,
		Title:     "Job created",
		Summary:   "Deep work job persisted and awaiting execution.",
		Output:    stepOutput,
		CreatedAt: now,
	}

	return job, step, nil
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, errorType, message string) {
	writeJSON(w, status, map[string]any{
		"error":   errorType,
		"message": message,
	})
}

func writeDetailError(w http.ResponseWriter, status int, detail string) {
	writeJSON(w, status, map[string]any{
		"detail": detail,
	})
}

func parseQueryRequest(w http.ResponseWriter, req *http.Request) (*AgentQueryRequest, bool) {
	defer req.Body.Close()

	var queryReq AgentQueryRequest
	if err := json.NewDecoder(req.Body).Decode(&queryReq); err != nil {
		writeError(w, http.StatusBadRequest, "ValidationError", "invalid JSON body")
		return nil, false
	}

	safeQuery, err := SanitizeInput(queryReq.Query)
	if err != nil {
		writeError(w, http.StatusBadRequest, "ValidationError", err.Error())
		return nil, false
	}
	queryReq.Query = safeQuery
	if queryReq.Context == nil {
		queryReq.Context = map[string]any{}
	}
	return &queryReq, true
}

func splitCSV(value string) []string {
	parts := strings.Split(value, ",")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		trimmed := strings.TrimSpace(part)
		if trimmed != "" {
			result = append(result, trimmed)
		}
	}
	return result
}

func boolPtr(value bool) *bool {
	return &value
}

func bookingResponseMap(response *BookingResponse) map[string]any {
	payload := map[string]any{
		"status":  response.Status,
		"message": response.Message,
	}
	if response.AppointmentID != "" {
		payload["appointment_id"] = response.AppointmentID
	}
	if response.ConfirmationToken != "" {
		payload["confirmation_token"] = response.ConfirmationToken
	}
	if response.Draft != nil {
		payload["draft"] = response.Draft
	}
	if response.Details != nil {
		payload["details"] = response.Details
	}
	return payload
}
