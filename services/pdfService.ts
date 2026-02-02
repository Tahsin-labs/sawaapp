
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BillData, FIXED_COMPANY_DETAILS } from '../types';

export const generatePDF = (data: BillData, total: number) => {
  const doc = new jsPDF();
  const customerName = data.customerName || 'VALUED CUSTOMER';
  const pageWidth = doc.internal.pageSize.getWidth();
  const centerX = pageWidth / 2;

  // --- 1. SAWA HEADER (PRIMARY) ---
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text(FIXED_COMPANY_DETAILS.name, centerX, 20, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  doc.text(FIXED_COMPANY_DETAILS.location, centerX, 26, { align: 'center' });
  
  // Removed the PO Box line as requested

  // Heavy line separator - adjusted Y slightly for cleaner gap
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.line(20, 32, pageWidth - 20, 32);

  // --- 2. CUSTOMER INFO (SECONDARY) ---
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 100, 100);
  doc.text("STATEMENT FOR:", 20, 44);

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(customerName.toUpperCase(), 20, 52);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(data.trnNumber ? `TRN: ${data.trnNumber}` : "TRN: 100302845100003", 20, 58);

  // Document Type Tag
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text("PENDING BILLS STATEMENT", pageWidth - 20, 52, { align: 'right' });
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(`DATE: ${new Date().toLocaleDateString()}`, pageWidth - 20, 58, { align: 'right' });

  // --- 3. FORMAL TABLE ---
  const tableData = data.items.map(item => [
    item.date,
    item.refNumber.toUpperCase(),
    `${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} Dr`
  ]);

  autoTable(doc, {
    startY: 70,
    head: [['Date', 'R E F  Number', 'Pending Amount']],
    body: tableData,
    theme: 'grid', 
    headStyles: {
      fillColor: [240, 240, 240],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 30, 30],
      lineColor: [220, 220, 220],
    },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 'auto' },
      2: { halign: 'right', cellWidth: 50, fontStyle: 'bold' }
    },
    foot: [['', 'TOTAL PENDING AMOUNT', `${total.toLocaleString('en-US', { minimumFractionDigits: 2 })} Dr`]],
    footStyles: {
      fillColor: [245, 245, 245],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      lineColor: [0, 0, 0],
      lineWidth: 0.1,
      halign: 'right'
    },
    margin: { left: 20, right: 20 }
  });

  // Footer
  const finalY = (doc as any).lastAutoTable.finalY + 20;
  doc.setFontSize(8);
  doc.setTextColor(150);
  doc.setFont('helvetica', 'italic');
  doc.text("This is a computer generated document issued by SAWA ADHESIVE INDUSTRIES LLC.", centerX, finalY, { align: 'center' });

  // Save the PDF
  const fileName = `SAWA_Statement_${customerName.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
};
