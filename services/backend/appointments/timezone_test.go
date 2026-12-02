package appointments

import (
	"testing"
	"time"

	"github.com/google/uuid"
)

func TestHospitalLocationIsIST(t *testing.T) {
	_, offset := time.Date(2026, 12, 2, 0, 0, 0, 0, hospitalLocation).Zone()
	if offset != (5*60+30)*60 {
		t.Fatalf("hospital offset = %ds, want +05:30", offset)
	}
	if hospitalLocation.String() != hospitalTimeZone {
		t.Fatalf("hospitalLocation = %q, want %q (tzdata must be embedded)", hospitalLocation, hospitalTimeZone)
	}
}

func TestAvailabilityDate_TodayUsesHospitalCalendar(t *testing.T) {
	tests := []struct {
		name string
		now  time.Time
		want string
	}{
		// 00:00–05:30 IST is still the previous day in UTC; "today" must be the IST day.
		{name: "00:00 IST", now: time.Date(2026, 12, 1, 18, 30, 0, 0, time.UTC), want: "2026-12-02"},
		{name: "00:30 IST", now: time.Date(2026, 12, 1, 19, 0, 0, 0, time.UTC), want: "2026-12-02"},
		{name: "05:29 IST", now: time.Date(2026, 12, 1, 23, 59, 0, 0, time.UTC), want: "2026-12-02"},
		{name: "05:30 IST", now: time.Date(2026, 12, 2, 0, 0, 0, 0, time.UTC), want: "2026-12-02"},
		{name: "23:59 IST", now: time.Date(2026, 12, 1, 18, 29, 0, 0, time.UTC), want: "2026-12-01"},
		{name: "year boundary", now: time.Date(2026, 12, 31, 19, 0, 0, 0, time.UTC), want: "2027-01-01"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := availabilityDate("", tt.now)
			if err != nil {
				t.Fatalf("availabilityDate() error = %v", err)
			}
			if got.Format("2006-01-02") != tt.want {
				t.Fatalf("availabilityDate() = %s, want %s", got.Format("2006-01-02"), tt.want)
			}
			if got.Location() != hospitalLocation || got.Hour() != 0 || got.Minute() != 0 {
				t.Fatalf("availabilityDate() = %v, want IST midnight", got)
			}
		})
	}
}

func TestAvailabilityDate_ExplicitDate(t *testing.T) {
	got, err := availabilityDate("2026-12-02", time.Date(2030, 1, 1, 0, 0, 0, 0, time.UTC))
	if err != nil {
		t.Fatalf("availabilityDate() error = %v", err)
	}
	want := time.Date(2026, 12, 1, 18, 30, 0, 0, time.UTC)
	if !got.Equal(want) {
		t.Fatalf("availabilityDate(2026-12-02) = %v, want IST midnight %v", got, want)
	}

	for _, bad := range []string{"02-12-2026", "2026-13-01", "2026-12-02T00:00:00Z", "tomorrow"} {
		if _, err := availabilityDate(bad, time.Now()); err == nil {
			t.Errorf("availabilityDate(%q) error = nil", bad)
		}
	}
}

func TestWorkingWindow_IsHospitalWallClock(t *testing.T) {
	day := time.Date(2026, 12, 2, 0, 0, 0, 0, hospitalLocation)
	start, end := workingWindow(day, 9, 17)

	if want := time.Date(2026, 12, 2, 3, 30, 0, 0, time.UTC); !start.Equal(want) {
		t.Fatalf("start = %v, want 09:00 IST (%v)", start.UTC(), want)
	}
	if want := time.Date(2026, 12, 2, 11, 30, 0, 0, time.UTC); !end.Equal(want) {
		t.Fatalf("end = %v, want 17:00 IST (%v)", end.UTC(), want)
	}

	// A day value carried in UTC must still resolve to the same IST calendar day.
	startFromUTC, _ := workingWindow(day.UTC(), 9, 17)
	if !startFromUTC.Equal(start) {
		t.Fatalf("workingWindow(UTC day) start = %v, want %v", startFromUTC, start)
	}
}

func TestGetProviderAvailability_EarlyMorningISTUsesISTDayAndHours(t *testing.T) {
	svc, err := initService()
	if err != nil {
		t.Fatalf("initService() error = %v", err)
	}

	// 00:30 IST on 2026-12-02 == 19:00 UTC on 2026-12-01.
	original := availabilityNow
	availabilityNow = func() time.Time { return time.Date(2026, 12, 1, 19, 0, 0, 0, time.UTC) }
	t.Cleanup(func() { availabilityNow = original })

	ctx := testContext(uuid.New().String(), uuid.New().String())
	providerID := uuid.New().String()

	// 09:00 IST on the IST "today" -> must show as the booked 09:00 slot.
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID,
		time.Date(2026, 12, 2, 9, 0, 0, 0, hospitalLocation), 30)
	// 16:30 IST on the previous IST day (11:00 UTC on the UTC date) must not leak in.
	mustCreateAppointment(t, svc, ctx, uuid.New().String(), providerID,
		time.Date(2026, 12, 1, 16, 30, 0, 0, hospitalLocation), 30)

	avail, err := svc.GetProviderAvailability(ctx, &AvailabilityRequest{ID: providerID})
	if err != nil {
		t.Fatalf("GetProviderAvailability() error = %v", err)
	}
	if avail.Date != "2026-12-02" {
		t.Fatalf("date = %s, want IST today 2026-12-02", avail.Date)
	}
	if len(avail.Slots) != 16 {
		t.Fatalf("slots = %d, want 16 (09:00-17:00 every 30 min)", len(avail.Slots))
	}
	if avail.Slots[0].StartTime != "09:00" || avail.Slots[len(avail.Slots)-1].EndTime != "17:00" {
		t.Fatalf("slot range = %s-%s, want 09:00-17:00", avail.Slots[0].StartTime, avail.Slots[len(avail.Slots)-1].EndTime)
	}

	for _, slot := range avail.Slots {
		switch slot.StartTime {
		case "09:00":
			if slot.IsAvailable || slot.Reason != "BOOKED" {
				t.Errorf("09:00 IST slot = %+v, want BOOKED", slot)
			}
		default:
			if !slot.IsAvailable {
				t.Errorf("slot %s unexpectedly booked (previous-day or UTC-shifted appointment leaked)", slot.StartTime)
			}
		}
	}
}
