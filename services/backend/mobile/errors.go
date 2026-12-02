package mobile

import (
	"net/http"

	"encore.dev/beta/errs"
)

// ProblemDetails implements RFC 7807 Problem Details for HTTP APIs.
// It also satisfies errs.ErrDetails so it can be attached to Encore errors.
type ProblemDetails struct {
	Type          string `json:"type"`
	Title         string `json:"title"`
	Status        int    `json:"status"`
	Detail        string `json:"detail"`
	Instance      string `json:"instance"`
	CorrelationID string `json:"correlation_id,omitempty"`
	Retryable     bool   `json:"retryable"`
}

// ErrDetails is the marker method required by encore.dev/beta/errs.ErrDetails.
func (p *ProblemDetails) ErrDetails() {}

// errorCodeToProblemType maps encore error codes to stable problem type strings.
var errorCodeToProblemType = map[errs.ErrCode]string{
	errs.InvalidArgument:    "INVALID_ARGUMENT",
	errs.PermissionDenied:   "PERMISSION_DENIED",
	errs.NotFound:           "NOT_FOUND",
	errs.Internal:           "INTERNAL_ERROR",
	errs.AlreadyExists:      "ALREADY_EXISTS",
	errs.Unauthenticated:    "UNAUTHENTICATED",
	errs.DeadlineExceeded:   "TIMEOUT",
	errs.ResourceExhausted:  "RATE_LIMITED",
	errs.FailedPrecondition: "FAILED_PRECONDITION",
}

// errorCodeToHTTPStatus maps encore error codes to HTTP status codes.
var errorCodeToHTTPStatus = map[errs.ErrCode]int{
	errs.InvalidArgument:    http.StatusBadRequest,
	errs.PermissionDenied:   http.StatusForbidden,
	errs.NotFound:           http.StatusNotFound,
	errs.Internal:           http.StatusInternalServerError,
	errs.AlreadyExists:      http.StatusConflict,
	errs.Unauthenticated:    http.StatusUnauthorized,
	errs.DeadlineExceeded:   http.StatusGatewayTimeout,
	errs.ResourceExhausted:  http.StatusTooManyRequests,
	errs.FailedPrecondition: http.StatusPreconditionFailed,
}

// IsRetryable returns true for 5xx-class codes and 429 (rate limited).
// Most 4xx codes (except 409/Conflict) are client errors and not retryable.
func IsRetryable(code errs.ErrCode) bool {
	switch code {
	case errs.Internal, errs.DeadlineExceeded, errs.ResourceExhausted:
		return true
	default:
		return false
	}
}

// NewProblemDetails builds a ProblemDetails value from an Encore error.
func NewProblemDetails(err *errs.Error, correlationID string) *ProblemDetails {
	problemType, ok := errorCodeToProblemType[err.Code]
	if !ok {
		problemType = "UNKNOWN"
	}

	status, ok := errorCodeToHTTPStatus[err.Code]
	if !ok {
		status = http.StatusInternalServerError
	}

	return &ProblemDetails{
		Type:          problemType,
		Title:         http.StatusText(status),
		Status:        status,
		Detail:        err.Message,
		Instance:      "",
		CorrelationID: correlationID,
		Retryable:     IsRetryable(err.Code),
	}
}
