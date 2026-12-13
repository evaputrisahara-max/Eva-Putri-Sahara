import { useMemo, useState } from 'react';
import { FileDown, Printer } from 'lucide-react';
import {
  InventoryItem,
  KATEGORI_LIST,
  KONDISI_LIST,
  KategoriBarang,
  KondisiBarang,
  SchoolSettings,
  calculateInventorySummary,
  formatTanggalIndo,
} from '../types/inventory';
import { exportInventoryToPDF } from '../utils/pdfExport';
import { ConditionText } from './ConditionText';
import { SchoolLogo } from './SchoolLogo';

interface ReportViewProps {
  items: InventoryItem[];
  schoolSettings: SchoolSettings;
  userName: string;
  onNotify: (message: string) => void;
}

export function ReportView({
  items,
  schoolSettings,
  userName,
  onNotify,
}: ReportViewProps) {
  const [filterKategori, setFilterKategori] = useState<KategoriBarang | 'Semua'>('Semua');
  const [filterKondisi, setFilterKondisi] = useState<KondisiBarang | 'Semua'>('Semua');

  const filteredItems = useMemo(() => {
    return items
      .filter((item) => {
        const matchKat =
          filterKategori === 'Semua' || item.kategori === filterKategori;
        const matchKon =
          filterKondisi === 'Semua' || item.kondisi === filterKondisi;
        return matchKat && matchKon;
      })
      .sort((a, b) => a.kodeBarang.localeCompare(b.kodeBarang));
  }, [items, filterKategori, filterKondisi]);

  const summary = useMemo(
    () => calculateInventorySummary(filteredItems),
    [filteredItems]
  );

  const todayStr = formatTanggalIndo(new Date().toISOString().slice(0, 10));
  const filterLabel = `${
    filterKategori === 'Semua' ? 'Semua Kategori' : filterKategori
  } · ${filterKondisi === 'Semua' ? 'Semua Kondisi' : filterKondisi}`;

  const handleDownloadPDF = () => {
    exportInventoryToPDF(filteredItems, schoolSettings, userName, filterLabel);
    onNotify('Laporan inventaris berhasil diunduh dalam format PDF.');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Controls Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0A1E47]">
            Laporan Inventaris Barang
          </h2>
          <p className="text-sm text-[#3E557E] mt-1">
            Daftar seluruh barang sekolah beserta rekap kondisi, lokasi, dan tanggal pendataan siap cetak atau unduh PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={filteredItems.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <FileDown className="w-4 h-4" aria-hidden="true" />
            <span>Unduh PDF</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            disabled={filteredItems.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] disabled:opacity-50 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-[#D8E3F4] rounded-2xl p-4 shadow-xs no-print">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="report-kategori"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Filter Kategori Barang
            </label>
            <select
              id="report-kategori"
              value={filterKategori}
              onChange={(e) =>
                setFilterKategori(e.target.value as KategoriBarang | 'Semua')
              }
              className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            >
              <option value="Semua">Semua Kategori</option>
              {KATEGORI_LIST.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="report-kondisi"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Filter Kondisi Barang
            </label>
            <select
              id="report-kondisi"
              value={filterKondisi}
              onChange={(e) =>
                setFilterKondisi(e.target.value as KondisiBarang | 'Semua')
              }
              className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            >
              <option value="Semua">Semua Kondisi</option>
              {KONDISI_LIST.map((kon) => (
                <option key={kon} value={kon}>
                  {kon}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Printable Formal Report Paper */}
      <article className="bg-white border border-[#D8E3F4] rounded-2xl p-6 sm:p-8 shadow-xs print-container">
        {/* Letterhead */}
        <div className="border-b-2 border-[#0F2D6B] pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <SchoolLogo
              logoDataUrl={schoolSettings.logoDataUrl}
              schoolName={schoolSettings.namaSekolah}
              size="md"
            />
            <div>
              <div className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0F2D6B]">
                {schoolSettings.namaSekolah}
              </div>
              <div className="text-xs text-[#5C749E]">
                {schoolSettings.alamatSekolah}
              </div>
              <h3 className="font-display text-sm font-semibold text-[#2563EB] mt-1">
                Laporan Data Inventaris Barang Sekolah
              </h3>
            </div>
          </div>

          <div className="text-xs text-[#3E557E] tabular-nums sm:text-right">
            <div>Tanggal Cetak: {todayStr}</div>
            <div>Cakupan: {filterLabel}</div>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="p-3.5 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4]">
            <div className="text-xs font-medium text-[#5C749E]">Total Jumlah Barang</div>
            <div className="font-display text-xl font-bold text-[#0F2D6B] tabular-nums mt-1">
              {summary.totalUnit}{' '}
              <span className="text-xs font-normal font-sans text-[#5C749E]">unit</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4]">
            <div className="text-xs font-medium text-[#5C749E]">Kondisi Baik</div>
            <div className="font-display text-xl font-bold text-[#16A34A] tabular-nums mt-1">
              {summary.baikUnit}{' '}
              <span className="text-xs font-normal font-sans text-[#5C749E]">
                ({summary.baikPersen}%)
              </span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4]">
            <div className="text-xs font-medium text-[#5C749E]">Rusak Ringan</div>
            <div className="font-display text-xl font-bold text-[#B45309] tabular-nums mt-1">
              {summary.rusakRinganUnit}{' '}
              <span className="text-xs font-normal font-sans text-[#5C749E]">
                ({summary.rusakRinganPersen}%)
              </span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4]">
            <div className="text-xs font-medium text-[#5C749E]">Rusak Berat</div>
            <div className="font-display text-xl font-bold text-[#B91C1C] tabular-nums mt-1">
              {summary.rusakBeratUnit}{' '}
              <span className="text-xs font-normal font-sans text-[#5C749E]">
                ({summary.rusakBeratPersen}%)
              </span>
            </div>
          </div>
        </div>

        {/* Full Inventory Table */}
        {filteredItems.length === 0 ? (
          <div className="py-10 text-center text-sm text-[#5C749E]">
            Tidak ada data barang yang sesuai dengan filter laporan yang dipilih.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EBF2FE] border-y border-[#C5D5EC] text-xs font-semibold text-[#0F2D6B]">
                  <th className="py-2.5 px-3 w-10 text-center">No</th>
                  <th className="py-2.5 px-3">Kode Barang</th>
                  <th className="py-2.5 px-3">Nama Barang</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3 text-right">Jumlah</th>
                  <th className="py-2.5 px-3">Kondisi</th>
                  <th className="py-2.5 px-3">Lokasi</th>
                  <th className="py-2.5 px-3">Tanggal Pendataan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF2FE] text-xs sm:text-sm">
                {filteredItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-[#F7FAFF]/80">
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums text-[#5C749E]">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-xs text-[#2563EB] whitespace-nowrap">
                      {item.kodeBarang}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#0A1E47]">
                      {item.namaBarang}
                    </td>
                    <td className="py-2.5 px-3 text-[#3E557E] whitespace-nowrap">
                      {item.kategori}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-medium text-[#0A1E47] whitespace-nowrap">
                      {item.jumlah}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <ConditionText kondisi={item.kondisi} />
                    </td>
                    <td className="py-2.5 px-3 text-[#3E557E]">
                      {item.lokasi}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[#5C749E] whitespace-nowrap tabular-nums">
                      {formatTanggalIndo(item.tanggalPendataan)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-[#EBF2FE] border-y border-[#C5D5EC] text-xs sm:text-sm font-semibold text-[#0F2D6B]">
                  <td colSpan={4} className="py-2.5 px-3 text-right">
                    Total Jumlah Barang
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {summary.totalUnit}
                  </td>
                  <td colSpan={3} className="py-2.5 px-3 font-normal text-[#3E557E]">
                    unit ({summary.totalEntri} jenis barang)
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}

        {/* Signature Block */}
        <div className="mt-10 pt-6 border-t border-[#D8E3F4] grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs sm:text-sm text-[#3E557E]">
          <div className="sm:text-left">
            <div>Mengetahui,</div>
            <div className="font-medium text-[#0A1E47]">Kepala Sekolah</div>
            <div className="h-16" />
            <div className="font-semibold text-[#0A1E47]">
              {schoolSettings.namaKepalaSekolah || '-'}
            </div>
            <div className="text-xs text-[#5C749E] font-mono">
              {schoolSettings.nipKepalaSekolah
                ? `NIP. ${schoolSettings.nipKepalaSekolah}`
                : 'NIP. -'}
            </div>
          </div>

          <div className="sm:text-right flex flex-col sm:items-end">
            <div>Dilaporkan pada {todayStr},</div>
            <div className="font-medium text-[#0A1E47]">
              Staf Administrasi / Sarpras
            </div>
            <div className="h-16" />
            <div className="font-semibold text-[#0A1E47]">
              {schoolSettings.namaStafAdministrasi || userName}
            </div>
            <div className="text-xs text-[#5C749E]">
              Staf Administrasi Sekolah
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
