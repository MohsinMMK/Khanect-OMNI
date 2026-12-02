package appointments

import (
	"time"
	// Embed the IANA zone database: the production container image may not
	// ship /usr/share/zoneinfo, and slot generation must not silently fall
	// back to UTC there.
	_ "time/tzdata"
)

// hospitalTimeZone is the wall-clock zone of every tenant (Hyderabad hospitals).
const hospitalTimeZone = "Asia/Kolkata"

// hospitalLocation is used for working hours and for deciding what "today" is.
// IST is UTC+05:30 with no DST, so a fixed zone is an exact fallback.
var hospitalLocation = loadHospitalLocation()

func loadHospitalLocation() *time.Location {
	loc, err := time.LoadLocation(hospitalTimeZone)
	if err != nil {
		return time.FixedZone("IST", (5*60+30)*60)
	}
	return loc
}

// availabilityNow is swappable in tests.
var availabilityNow = time.Now

// availabilityDate resolves the requested calendar day (YYYY-MM-DD) as
// midnight in hospital time; an empty value means today in hospital time.
func availabilityDate(raw string, now time.Time) (time.Time, error) {
	if raw == "" {
		local := now.In(hospitalLocation)
		return time.Date(local.Year(), local.Month(), local.Day(), 0, 0, 0, 0, hospitalLocation), nil
	}
	return time.ParseInLocation("2006-01-02", raw, hospitalLocation)
}

// workingWindow returns the [start, end) working-hours window of day in hospital time.
func workingWindow(day time.Time, startHour, endHour int) (time.Time, time.Time) {
	local := day.In(hospitalLocation)
	start := time.Date(local.Year(), local.Month(), local.Day(), startHour, 0, 0, 0, hospitalLocation)
	end := time.Date(local.Year(), local.Month(), local.Day(), endHour, 0, 0, 0, hospitalLocation)
	return start, end
}
