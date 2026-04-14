package reports

import (
	"context"

	"encore.dev/cron"
	"encore.dev/rlog"
)

// ReportSchedulerJob runs scheduled reports every hour.
var ReportSchedulerJob = cron.NewJob("report-scheduler", cron.JobConfig{
	Title:    "Run scheduled reports",
	Every:    1 * cron.Hour,
	Endpoint: RunScheduledReports,
})

// RunScheduledReports is the cron endpoint that executes due reports.
//
//encore:api private method=POST path=/reports/cron/run
func RunScheduledReports(ctx context.Context) error {
	svc, err := initService()
	if err != nil {
		rlog.Error("failed to init reports service for cron", "error", err)
		return err
	}
	if err := svc.executeScheduledReports(ctx); err != nil {
		rlog.Error("scheduled report execution failed", "error", err)
		return err
	}
	return nil
}
