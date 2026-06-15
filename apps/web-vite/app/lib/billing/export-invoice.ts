import type { jsPDF as JsPDFDocument } from "jspdf";
import type { Invoice } from "../../components/billing/ExpandableInvoiceRow";

function formatCurrency(paisa: number): string {
  return `₹${(paisa / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export async function exportInvoiceToPdf(invoice: Invoice): Promise<void> {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("Khanect Hospital", margin, 20);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  doc.text("123 Healthcare Avenue, Medical District", margin, 26);
  doc.text("Phone: +91 98765 43210 | Email: billing@khanect.health", margin, 31);

  // Invoice Title & Meta
  doc.setTextColor(0);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("TAX INVOICE", pageWidth - margin, 20, { align: "right" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Invoice Number: ${invoice.invoice_number}`, pageWidth - margin, 26, { align: "right" });
  doc.text(`Date: ${formatDate(invoice.invoice_date)}`, pageWidth - margin, 31, { align: "right" });
  doc.text(`Due Date: ${formatDate(invoice.due_date)}`, pageWidth - margin, 36, { align: "right" });

  // Patient Info
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Billed To:", margin, 45);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(invoice.patient_name, margin, 51);
  doc.text(`Patient ID: ${invoice.patient_id}`, margin, 57);

  // Line Items Table
  const tableBody = invoice.items.map((item) => [
    item.description,
    (item.quantity / 100).toFixed(2),
    formatCurrency(item.unit_price),
    formatCurrency(item.total),
  ]);

  autoTable(doc, {
    startY: 65,
    head: [["Description", "Quantity", "Unit Price", "Amount"]],
    body: tableBody,
    theme: "striped",
    headStyles: {
      fillColor: [31, 41, 55],
      textColor: 255,
      fontStyle: "bold",
    },
    styles: {
      fontSize: 9,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 30, halign: "center" },
      2: { cellWidth: 40, halign: "right" },
      3: { cellWidth: 40, halign: "right" },
    },
    margin: { left: margin, right: margin },
  });

  // Totals
  const finalY =
    (doc as unknown as JsPDFDocument & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
    100;
  const totalsX = pageWidth - margin - 60;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");

  let currentY = finalY + 10;
  doc.text("Subtotal:", totalsX, currentY);
  doc.text(formatCurrency(invoice.subtotal), pageWidth - margin, currentY, { align: "right" });

  if (invoice.tax_amount > 0) {
    currentY += 6;
    doc.text("Tax:", totalsX, currentY);
    doc.text(formatCurrency(invoice.tax_amount), pageWidth - margin, currentY, { align: "right" });
  }

  if (invoice.discount_amount > 0) {
    currentY += 6;
    doc.text("Discount:", totalsX, currentY);
    doc.text(`-${formatCurrency(invoice.discount_amount)}`, pageWidth - margin, currentY, {
      align: "right",
    });
  }

  currentY += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Total:", totalsX, currentY);
  doc.text(formatCurrency(invoice.total_amount), pageWidth - margin, currentY, { align: "right" });

  if (invoice.amount_paid > 0) {
    currentY += 7;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Amount Paid:", totalsX, currentY);
    doc.text(formatCurrency(invoice.amount_paid), pageWidth - margin, currentY, { align: "right" });

    currentY += 6;
    doc.setFont("helvetica", "bold");
    doc.text("Balance Due:", totalsX, currentY);
    doc.text(formatCurrency(invoice.balance_due), pageWidth - margin, currentY, { align: "right" });
  }

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);
  doc.text(
    "Thank you for choosing Khanect Hospital. For queries, contact billing@khanect.health",
    pageWidth / 2,
    footerY,
    { align: "center" },
  );

  // Download via blob URL
  const blob = doc.output("blob");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `invoice-${invoice.invoice_number}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
