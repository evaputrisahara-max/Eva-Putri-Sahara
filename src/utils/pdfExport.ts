import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  InventoryItem,
  SchoolSettings,
  calculateInventorySummary,
  formatTanggalIndo,
} from '../types/inventory';

export function exportInventoryToPDF(
  items: InventoryItem[],
  schoolSettings: SchoolSettings,
  loggedInUserName: string,
  filterLabel: string
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const summary = calculateInventorySummary(items);
  const todayStr = formatTanggalIndo(new Date().toISOString().slice(0, 10));

  let headerTopY = 14;
  let textStartX = 14;

  // Render uploaded school logo if available (safe PNG/JPEG/WEBP data URL)
  if (schoolSettings.logoDataUrl) {
    try {
      const format = schoolSettings.logoDataUrl.includes('image/png')
        ? 'PNG'
        : schoolSettings.logoDataUrl.includes('image/webp')
          ? 'WEBP'
          : 'JPEG';
      doc.addImage(schoolSettings.logoDataUrl, format, 14, 12, 18, 18);
      textStartX = 36;
    } catch {
      textStartX = 14;
    }
  }

  // School Letterhead
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(20, 40, 80); // Navy #142850
  doc.text(schoolSettings.namaSekolah.toUpperCase(), textStartX, headerTopY + 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(schoolSettings.alamatSekolah || '-', textStartX, headerTopY + 9);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(37, 99, 235);
  doc.text(
    'INVENTARISKU · LAPORAN DATA INVENTARIS SEKOLAH',
    textStartX,
    headerTopY + 15
  );

  // Divider line
  doc.setDrawColor(20, 40, 80);
  doc.setLineWidth(0.6);
  doc.line(14, 34, 196, 34);

  // Metadata & Summary Info
  const staffDisplayName =
    schoolSettings.namaStafAdministrasi || loggedInUserName || '-';

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(15, 30, 61);
  doc.text(`Tanggal Cetak: ${todayStr}`, 14, 41);
  doc.text(`Cakupan Data: ${filterLabel}`, 14, 46);
  doc.text(`Staf Administrasi: ${staffDisplayName}`, 120, 41);
  doc.text(
    `Total: ${summary.totalUnit} unit (${summary.totalEntri} entri)`,
    120,
    46
  );

  // Summary Box
  doc.setFillColor(239, 245, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 50, 182, 13, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(20, 40, 80);
  doc.text(`Total Barang: ${summary.totalUnit} unit`, 18, 58);
  doc.setTextColor(22, 101, 52);
  doc.text(`Baik: ${summary.baikUnit} (${summary.baikPersen}%)`, 68, 58);
  doc.setTextColor(180, 83, 9);
  doc.text(
    `Rusak Ringan: ${summary.rusakRinganUnit} (${summary.rusakRinganPersen}%)`,
    110,
    58
  );
  doc.setTextColor(185, 28, 28);
  doc.text(
    `Rusak Berat: ${summary.rusakBeratUnit} (${summary.rusakBeratPersen}%)`,
    158,
    58
  );

  // Inventory Table
  const tableRows = items.map((item, idx) => [
    String(idx + 1),
    item.kodeBarang,
    item.namaBarang,
    item.kategori,
    String(item.jumlah),
    item.kondisi,
    item.lokasi,
    formatTanggalIndo(item.tanggalPendataan),
  ]);

  autoTable(doc, {
    startY: 68,
    head: [
      [
        'No',
        'Kode Barang',
        'Nama Barang',
        'Kategori',
        'Jumlah',
        'Kondisi',
        'Lokasi',
        'Tanggal',
      ],
    ],
    body: tableRows,
    foot: [
      [
        '',
        'TOTAL',
        `${summary.totalEntri} jenis barang`,
        '',
        String(summary.totalUnit),
        '',
        '',
        '',
      ],
    ],
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [15, 30, 61],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [20, 40, 80],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [239, 245, 252],
      textColor: [20, 40, 80],
      fontStyle: 'bold',
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { cellWidth: 24 },
      4: { halign: 'right', cellWidth: 16 },
    },
    margin: { left: 14, right: 14 },
  });

  // Signature block below table
  const finalY =
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ?.finalY ?? 180;
  const sigY = finalY + 14 > 260 ? 20 : finalY + 14;
  if (finalY + 14 > 260) {
    doc.addPage();
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Mengetahui,', 20, sigY);
  doc.text('Kepala Sekolah', 20, sigY + 5);
  doc.text(`Dilaporkan pada ${todayStr},`, 132, sigY);
  doc.text('Staf Administrasi / Sarpras', 132, sigY + 5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 30, 61);
  doc.text(schoolSettings.namaKepalaSekolah || '-', 20, sigY + 24);
  doc.text(staffDisplayName, 132, sigY + 24);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    schoolSettings.nipKepalaSekolah
      ? `NIP. ${schoolSettings.nipKepalaSekolah}`
      : 'NIP. -',
    20,
    sigY + 29
  );
  doc.text('Staf Administrasi Sekolah', 132, sigY + 29);

  const dateSlug = new Date().toISOString().slice(0, 10);
  doc.save(`Laporan_Inventaris_INVENTARISKU_${dateSlug}.pdf`);
}
