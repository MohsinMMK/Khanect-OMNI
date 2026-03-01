package appointments

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestAppointment_Validate(t *testing.T) {
	valid := Appointment{
		PatientID:       uuid.New(),
		ProviderID:      uuid.New(),
		ScheduledAt:     time.Now().Add(time.Hour),
		DurationMinutes: 30,
		Status:          StatusScheduled,
	}

	tests := []struct {
		name    string
		mod     func(*Appointment)
		wantErr bool
	}{
		{"valid appointment", func(a *Appointment) {}, false},
		{"missing patient_id", func(a *Appointment) { a.PatientID = uuid.Nil }, true},
		{"missing provider_id", func(a *Appointment) { a.ProviderID = uuid.Nil }, true},
		{"missing scheduled_at", func(a *Appointment) { a.ScheduledAt = time.Time{} }, true},
		{"duration too short", func(a *Appointment) { a.DurationMinutes = 2 }, true},
		{"duration too long", func(a *Appointment) { a.DurationMinutes = 500 }, true},
		{"invalid status", func(a *Appointment) { a.Status = "invalid" }, true},
		{"reason too long", func(a *Appointment) {
			s := make([]byte, 501)
			for i := range s {
				s[i] = 'a'
			}
			str := string(s)
			a.Reason = &str
		}, true},
		{"notes too long", func(a *Appointment) {
			s := make([]byte, 2001)
			for i := range s {
				s[i] = 'a'
			}
			str := string(s)
			a.Notes = &str
		}, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			a := valid
			tt.mod(&a)
			err := a.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestIsValidTransition(t *testing.T) {
	tests := []struct {
		from, to AppointmentStatus
		valid    bool
	}{
		{StatusScheduled, StatusConfirmed, true},
		{StatusScheduled, StatusCancelled, true},
		{StatusScheduled, StatusNoShow, true},
		{StatusScheduled, StatusCompleted, false},
		{StatusConfirmed, StatusCompleted, true},
		{StatusConfirmed, StatusCancelled, true},
		{StatusConfirmed, StatusNoShow, true},
		{StatusConfirmed, StatusScheduled, false},
		{StatusCompleted, StatusScheduled, false},
		{StatusCompleted, StatusCancelled, false},
		{StatusCancelled, StatusScheduled, false},
		{StatusCancelled, StatusConfirmed, false},
		{StatusNoShow, StatusScheduled, false},
	}

	for _, tt := range tests {
		name := string(tt.from) + "->" + string(tt.to)
		t.Run(name, func(t *testing.T) {
			if got := IsValidTransition(tt.from, tt.to); got != tt.valid {
				t.Errorf("IsValidTransition(%s, %s) = %v, want %v", tt.from, tt.to, got, tt.valid)
			}
		})
	}
}

func TestAppointment_IsConflicting(t *testing.T) {
	provider := uuid.New()
	base := time.Date(2026, 2, 28, 10, 0, 0, 0, time.UTC)

	a1 := &Appointment{
		ProviderID:  provider,
		ScheduledAt: base,
		EndsAt:      base.Add(30 * time.Minute),
	}

	tests := []struct {
		name     string
		other    *Appointment
		conflict bool
	}{
		{
			"overlapping",
			&Appointment{ProviderID: provider, ScheduledAt: base.Add(15 * time.Minute), EndsAt: base.Add(45 * time.Minute)},
			true,
		},
		{
			"adjacent non-overlapping after",
			&Appointment{ProviderID: provider, ScheduledAt: base.Add(30 * time.Minute), EndsAt: base.Add(60 * time.Minute)},
			false,
		},
		{
			"adjacent non-overlapping before",
			&Appointment{ProviderID: provider, ScheduledAt: base.Add(-30 * time.Minute), EndsAt: base},
			false,
		},
		{
			"different provider",
			&Appointment{ProviderID: uuid.New(), ScheduledAt: base, EndsAt: base.Add(30 * time.Minute)},
			false,
		},
		{
			"fully contained",
			&Appointment{ProviderID: provider, ScheduledAt: base.Add(5 * time.Minute), EndsAt: base.Add(25 * time.Minute)},
			true,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := a1.IsConflicting(tt.other); got != tt.conflict {
				t.Errorf("IsConflicting() = %v, want %v", got, tt.conflict)
			}
		})
	}
}

func TestAppointment_ComputeEndsAt(t *testing.T) {
	start := time.Date(2026, 2, 28, 10, 0, 0, 0, time.UTC)
	a := &Appointment{ScheduledAt: start, DurationMinutes: 45}
	a.ComputeEndsAt()

	expected := start.Add(45 * time.Minute)
	if !a.EndsAt.Equal(expected) {
		t.Errorf("ComputeEndsAt() = %v, want %v", a.EndsAt, expected)
	}
}

func TestAppointment_GetSetTenantID(t *testing.T) {
	a := &Appointment{}
	tid := uuid.New()
	a.SetTenantID(tid.String())
	if got := a.GetTenantID(); got != tid.String() {
		t.Errorf("GetTenantID() = %v, want %v", got, tid.String())
	}
}

func TestRecurrencePattern_Validate(t *testing.T) {
	tests := []struct {
		name    string
		pattern RecurrencePattern
		wantErr bool
	}{
		{"valid weekly", RecurrencePattern{Pattern: "weekly", Interval: 1, DaysOfWeek: []int{1, 3, 5}}, false},
		{"valid daily", RecurrencePattern{Pattern: "daily", Interval: 1}, false},
		{"valid monthly", RecurrencePattern{Pattern: "monthly", Interval: 1}, false},
		{"invalid pattern", RecurrencePattern{Pattern: "yearly", Interval: 1}, true},
		{"interval too low", RecurrencePattern{Pattern: "weekly", Interval: 0}, true},
		{"interval too high", RecurrencePattern{Pattern: "weekly", Interval: 53}, true},
		{"invalid day of week", RecurrencePattern{Pattern: "weekly", Interval: 1, DaysOfWeek: []int{7}}, true},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			err := tt.pattern.Validate()
			if (err != nil) != tt.wantErr {
				t.Errorf("Validate() error = %v, wantErr %v", err, tt.wantErr)
			}
		})
	}
}

func TestIsValidStatus(t *testing.T) {
	if !IsValidStatus("scheduled") {
		t.Error("scheduled should be valid")
	}
	if !IsValidStatus("confirmed") {
		t.Error("confirmed should be valid")
	}
	if IsValidStatus("bogus") {
		t.Error("bogus should be invalid")
	}
}
