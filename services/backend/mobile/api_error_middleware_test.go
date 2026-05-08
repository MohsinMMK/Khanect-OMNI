package mobile

import (
	"context"
	"errors"
	"net/http"
	"testing"

	"encore.dev/beta/errs"
	"encore.dev/middleware"
)

func TestErrorMiddleware_ProblemDetailsFromEncoreError(t *testing.T) {
	encErr := &errs.Error{
		Code:    errs.InvalidArgument,
		Message: "bad request",
	}

	next := func(req middleware.Request) middleware.Response {
		return middleware.Response{Err: encErr}
	}

	req := middleware.Request{}
	resp := ErrorMiddleware(req, next)

	if resp.Err == nil {
		t.Fatal("expected error in response")
	}

	encResp, ok := resp.Err.(*errs.Error)
	if !ok {
		t.Fatalf("expected *errs.Error, got %T", resp.Err)
	}

	if encResp.Code != errs.InvalidArgument {
		t.Errorf("expected code InvalidArgument, got %v", encResp.Code)
	}

	pd, ok := encResp.Details.(*ProblemDetails)
	if !ok {
		t.Fatalf("expected ProblemDetails in Details, got %T", encResp.Details)
	}

	if pd.Type != "INVALID_ARGUMENT" {
		t.Errorf("expected type INVALID_ARGUMENT, got %s", pd.Type)
	}
	if pd.Status != http.StatusBadRequest {
		t.Errorf("expected status %d, got %d", http.StatusBadRequest, pd.Status)
	}
	if pd.Retryable {
		t.Error("expected retryable=false for 4xx error")
	}
	if pd.Detail != "bad request" {
		t.Errorf("expected detail 'bad request', got %s", pd.Detail)
	}

	ct := resp.Header().Get("Content-Type")
	if ct != "application/problem+json" {
		t.Errorf("expected Content-Type application/problem+json, got %s", ct)
	}
}

func TestErrorMiddleware_GenericErrorBecomesInternal(t *testing.T) {
	next := func(req middleware.Request) middleware.Response {
		return middleware.Response{Err: errors.New("something broke")}
	}

	req := middleware.Request{}
	resp := ErrorMiddleware(req, next)

	encResp, ok := resp.Err.(*errs.Error)
	if !ok {
		t.Fatalf("expected *errs.Error, got %T", resp.Err)
	}

	if encResp.Code != errs.Internal {
		t.Errorf("expected code Internal, got %v", encResp.Code)
	}

	pd, ok := encResp.Details.(*ProblemDetails)
	if !ok {
		t.Fatalf("expected ProblemDetails in Details, got %T", encResp.Details)
	}

	if pd.Type != "INTERNAL_ERROR" {
		t.Errorf("expected type INTERNAL_ERROR, got %s", pd.Type)
	}
	if !pd.Retryable {
		t.Error("expected retryable=true for internal error")
	}
}

func TestErrorMiddleware_NoErrorPassthrough(t *testing.T) {
	next := func(req middleware.Request) middleware.Response {
		return middleware.Response{HTTPStatus: http.StatusOK}
	}

	req := middleware.Request{}
	resp := ErrorMiddleware(req, next)

	if resp.Err != nil {
		t.Fatalf("expected no error, got %v", resp.Err)
	}
	if resp.HTTPStatus != http.StatusOK {
		t.Errorf("expected status 200, got %d", resp.HTTPStatus)
	}
}

func TestErrorMiddleware_RetryableLogic(t *testing.T) {
	tests := []struct {
		code    errs.ErrCode
		want    bool
		status  int
	}{
		{errs.Internal, true, http.StatusInternalServerError},
		{errs.DeadlineExceeded, true, http.StatusGatewayTimeout},
		{errs.ResourceExhausted, true, http.StatusTooManyRequests},
		{errs.InvalidArgument, false, http.StatusBadRequest},
		{errs.PermissionDenied, false, http.StatusForbidden},
		{errs.NotFound, false, http.StatusNotFound},
		{errs.AlreadyExists, false, http.StatusConflict},
	}

	for _, tt := range tests {
		t.Run(tt.code.String(), func(t *testing.T) {
			next := func(req middleware.Request) middleware.Response {
				return middleware.Response{Err: &errs.Error{Code: tt.code, Message: "test"}}
			}
			resp := ErrorMiddleware(middleware.Request{}, next)
			encResp := resp.Err.(*errs.Error)
			pd := encResp.Details.(*ProblemDetails)
			if pd.Retryable != tt.want {
				t.Errorf("retryable=%v, want %v", pd.Retryable, tt.want)
			}
			if resp.HTTPStatus != tt.status {
				t.Errorf("status=%d, want %d", resp.HTTPStatus, tt.status)
			}
		})
	}
}

