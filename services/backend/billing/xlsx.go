package billing

import (
	"fmt"

	"github.com/xuri/excelize/v2"
)

// formatReportCurrency formats paisa to INR string for Excel cells.
func formatReportCurrency(paisa int64) string {
	return fmt.Sprintf("%.2f", PaisaToRupees(paisa))
}

// BillingSummaryToExcel converts a BillingSummaryReport into an Excel workbook.
func BillingSummaryToExcel(report *BillingSummaryReport) ([]byte, error) {
	f := excelize.NewFile()
	defer f.Close()

	sheet := "Billing Summary"
	if _, err := f.NewSheet(sheet); err != nil {
		return nil, err
	}
	_ = f.DeleteSheet("Sheet1")

	// Title
	_ = f.SetCellValue(sheet, "A1", "Billing Summary Report")
	_ = f.SetCellValue(sheet, "A2", fmt.Sprintf("Period: %s to %s", report.FromDate, report.ToDate))

	// Headers
	headers := []string{"Metric", "Value"}
	for i, h := range headers {
		cellRef, _ := excelize.ColumnNumberToName(i + 1)
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s4", cellRef), h)
	}

	// Summary data
	summary := []struct{ Label, Value string }{
		{"Total Invoiced", formatReportCurrency(report.TotalInvoiced)},
		{"Total Paid", formatReportCurrency(report.TotalPaid)},
		{"Total Outstanding", formatReportCurrency(report.TotalOutstanding)},
		{"Total Refunded", formatReportCurrency(report.TotalRefunded)},
		{"Invoice Count", fmt.Sprintf("%d", report.InvoiceCount)},
		{"Paid Invoices", fmt.Sprintf("%d", report.PaidInvoiceCount)},
		{"Overdue Invoices", fmt.Sprintf("%d", report.OverdueInvoiceCount)},
	}
	for i, row := range summary {
		colA, _ := excelize.ColumnNumberToName(1)
		colB, _ := excelize.ColumnNumberToName(2)
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", colA, 5+i), row.Label)
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", colB, 5+i), row.Value)
	}

	// Daily breakdown
	startRow := 5 + len(summary) + 2
	_ = f.SetCellValue(sheet, fmt.Sprintf("A%d", startRow), "Daily Breakdown")
	breakdownHeaders := []string{"Date", "Invoiced", "Paid", "Outstanding", "Invoice Count"}
	for i, h := range breakdownHeaders {
		col, _ := excelize.ColumnNumberToName(i + 1)
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", col, startRow+1), h)
	}
	for i, d := range report.DailyBreakdown {
		c1, _ := excelize.ColumnNumberToName(1)
		c2, _ := excelize.ColumnNumberToName(2)
		c3, _ := excelize.ColumnNumberToName(3)
		c4, _ := excelize.ColumnNumberToName(4)
		c5, _ := excelize.ColumnNumberToName(5)
		row := startRow + 2 + i
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", c1, row), d.Date)
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", c2, row), formatReportCurrency(d.Invoiced))
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", c3, row), formatReportCurrency(d.Paid))
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", c4, row), formatReportCurrency(d.Outstanding))
		_ = f.SetCellValue(sheet, fmt.Sprintf("%s%d", c5, row), d.InvoiceCount)
	}

	buf, err := f.WriteToBuffer()
	if err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}
