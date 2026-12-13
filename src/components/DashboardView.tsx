import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Package,
  Pencil,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  AppView,
  InventoryItem,
  KATEGORI_LIST,
  KondisiBarang,
  SchoolSettings,
  UserRole,
  calculateInventorySummary,
  formatTanggalIndo,
} from '../types/inventory';
import { ConditionText } from './ConditionText';
import { SchoolLogo } from './SchoolLogo';

interface DashboardViewProps {
  items: InventoryItem[];
  schoolSettings: SchoolSettings;
  userName: string;
  userRole: UserRole;
  onNavigate: (view: AppView) => void;
  onFilterByCondition: (kondisi: KondisiBarang) => void;
  onEditItem: (item: InventoryItem) => void;
  onDeleteItem: (item: InventoryItem) => void;
  onAddNew: () => void;
}

export function DashboardView({
  items,
  schoolSettings,
  userName,
  userRole,
  onNavigate,
  onFilterByCondition,
  onEditItem,
  onDeleteItem,
  onAddNew,
}: DashboardViewProps) {
  const isStaff = userRole === 'staf';
  const summary = calculateInventorySummary(items);

  const recentItems = [...items]
    .sort((a, b) => b.tanggalPendataan.localeCompare(a.tanggalPendataan))
    .slice(0, 6);

  const categoryStats = KATEGORI_LIST.map((kategori) => {
    const unitTotal = items
      .filter((i) => i.kategori === kategori)
      .reduce((acc, cur) => acc + cur.jumlah, 0);
    return { kategori, unitTotal };
  }).sort((a, b) => b.unitTotal - a.unitTotal);

  const maxCategoryUnit = Math.max(
    1,
    ...categoryStats.map((c) => c.unitTotal)
  );

  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const total = summary.totalUnit > 0 ? summary.totalUnit : 1;
  const baikLen = (summary.baikUnit / total) * circumference;
  const ringanLen = (summary.rusakRinganUnit / total) * circumference;
  const beratLen = (summary.rusakBeratUnit / total) * circumference;

  return (
    <div className="space-y-6">
      {/* Welcome Banner with School Logo, School Name, User Name, and "Selamat Datang" */}
      <section className="bg-white border border-[#D8E3F4] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <SchoolLogo
            logoDataUrl={schoolSettings.logoDataUrl}
            schoolName={schoolSettings.namaSekolah}
            size="md"
          />
          <div className="min-w-0">
            <div className="font-display text-xs font-bold tracking-[0.04em] uppercase text-[#2563EB] truncate">
              {schoolSettings.namaSekolah}
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0A1E47] mt-0.5 text-balance">
              Selamat Datang, {userName}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C749E] mt-0.5">
              {isStaff
                ? 'Ringkasan status inventaris barang sarana dan prasarana sekolah terkini.'
                : 'Akses Kepala Sekolah · Pantauan ringkasan inventaris dan laporan resmi sekolah.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('laporan')}
            className="px-3.5 py-2 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] hover:bg-[#EBF2FE] text-xs font-semibold text-[#0F2D6B] transition-colors whitespace-nowrap"
          >
            Lihat Laporan
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pengaturan')}
            className="px-3.5 py-2 rounded-xl border border-[#C5D5EC] bg-white hover:bg-[#EBF2FE] text-xs font-semibold text-[#3E557E] transition-colors whitespace-nowrap"
          >
            {isStaff ? 'Pengaturan Sekolah' : 'Pengaturan Akun'}
          </button>
        </div>
      </section>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#D8E3F4] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-sm text-[#3E557E]">
            <span className="font-semibold">Total Barang</span>
            <span className="w-8 h-8 rounded-lg bg-[#EBF2FE] text-[#0F2D6B] flex items-center justify-center">
              <Package className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-[#0F2D6B] tabular-nums">
              {summary.totalUnit.toLocaleString('id-ID')}
            </span>
            <span className="text-xs font-medium text-[#5C749E]">unit</span>
          </div>
          <div className="mt-2 text-xs text-[#5C749E] tabular-nums">
            Dari {summary.totalEntri} entri data barang
          </div>
        </div>

        <button
          type="button"
          onClick={() => onFilterByCondition('Baik')}
          className="text-left bg-white border border-[#D8E3F4] hover:border-[#2563EB] rounded-2xl p-5 shadow-xs flex flex-col justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <div className="flex items-center justify-between text-sm text-[#3E557E]">
            <span className="font-semibold">Kondisi Baik</span>
            <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#16A34A] flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-[#16A34A] tabular-nums">
              {summary.baikUnit.toLocaleString('id-ID')}
            </span>
            <span className="text-xs font-medium text-[#5C749E]">unit</span>
          </div>
          <div className="mt-2 text-xs text-[#3E557E] tabular-nums">
            {summary.baikPersen}% layak pakai · Klik untuk filter
          </div>
        </button>

        <button
          type="button"
          onClick={() => onFilterByCondition('Rusak Ringan')}
          className="text-left bg-white border border-[#D8E3F4] hover:border-[#D97706] rounded-2xl p-5 shadow-xs flex flex-col justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
        >
          <div className="flex items-center justify-between text-sm text-[#3E557E]">
            <span className="font-semibold">Rusak Ringan</span>
            <span className="w-8 h-8 rounded-lg bg-[#FFFBEB] text-[#D97706] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-[#B45309] tabular-nums">
              {summary.rusakRinganUnit.toLocaleString('id-ID')}
            </span>
            <span className="text-xs font-medium text-[#5C749E]">unit</span>
          </div>
          <div className="mt-2 text-xs text-[#3E557E] tabular-nums">
            {summary.rusakRinganPersen}% perlu perbaikan ringan
          </div>
        </button>

        <button
          type="button"
          onClick={() => onFilterByCondition('Rusak Berat')}
          className="text-left bg-white border border-[#D8E3F4] hover:border-[#DC2626] rounded-2xl p-5 shadow-xs flex flex-col justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
        >
          <div className="flex items-center justify-between text-sm text-[#3E557E]">
            <span className="font-semibold">Rusak Berat</span>
            <span className="w-8 h-8 rounded-lg bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center">
              <XCircle className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold tracking-tight text-[#B91C1C] tabular-nums">
              {summary.rusakBeratUnit.toLocaleString('id-ID')}
            </span>
            <span className="text-xs font-medium text-[#5C749E]">unit</span>
          </div>
          <div className="mt-2 text-xs text-[#3E557E] tabular-nums">
            {summary.rusakBeratPersen}% tidak layak / perlu penggantian
          </div>
        </button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-5 bg-white border border-[#D8E3F4] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#0A1E47]">
                Grafik Kondisi Inventaris
              </h3>
              <p className="text-xs text-[#5C749E] mt-0.5">
                Proporsi unit barang berdasarkan kelayakan
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kategori')}
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Per Kategori</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="my-6 flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 140 140"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label="Grafik donat kondisi inventaris barang"
              >
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#EBF2FE"
                  strokeWidth="18"
                />
                {summary.totalUnit > 0 && (
                  <>
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#0F2D6B"
                      strokeWidth="18"
                      strokeDasharray={`${baikLen} ${circumference}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="18"
                      strokeDasharray={`${ringanLen} ${circumference}`}
                      strokeDashoffset={-baikLen}
                    />
                    <circle
                      cx="70"
                      cy="70"
                      r={radius}
                      fill="none"
                      stroke="#DC2626"
                      strokeWidth="18"
                      strokeDasharray={`${beratLen} ${circumference}`}
                      strokeDashoffset={-(baikLen + ringanLen)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-extrabold text-[#0F2D6B] tabular-nums">
                  {summary.baikPersen}%
                </span>
                <span className="text-[11px] font-medium text-[#5C749E]">
                  Kondisi Baik
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="flex items-center justify-between text-sm pb-2 border-b border-[#EBF2FE]">
                <span className="flex items-center gap-2 text-[#0A1E47] font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#0F2D6B] shrink-0" />
                  <span>Baik</span>
                </span>
                <span className="font-mono tabular-nums text-[#0A1E47] font-semibold">
                  {summary.baikUnit}{' '}
                  <span className="text-xs font-normal text-[#5C749E]">
                    ({summary.baikPersen}%)
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-sm pb-2 border-b border-[#EBF2FE]">
                <span className="flex items-center gap-2 text-[#0A1E47] font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6] shrink-0" />
                  <span>Rusak Ringan</span>
                </span>
                <span className="font-mono tabular-nums text-[#0A1E47] font-semibold">
                  {summary.rusakRinganUnit}{' '}
                  <span className="text-xs font-normal text-[#5C749E]">
                    ({summary.rusakRinganPersen}%)
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-[#0A1E47] font-medium">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#DC2626] shrink-0" />
                  <span>Rusak Berat</span>
                </span>
                <span className="font-mono tabular-nums text-[#0A1E47] font-semibold">
                  {summary.rusakBeratUnit}{' '}
                  <span className="text-xs font-normal text-[#5C749E]">
                    ({summary.rusakBeratPersen}%)
                  </span>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white border border-[#D8E3F4] rounded-2xl p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="font-display text-base font-bold text-[#0A1E47]">
                Jumlah Barang per Kategori
              </h3>
              <p className="text-xs text-[#5C749E] mt-0.5">
                Distribusi total unit dari 7 kategori inventaris sekolah
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('inventaris')}
              className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Kelola Data</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3.5">
            {categoryStats.map((cat) => {
              const widthPct = Math.round((cat.unitTotal / maxCategoryUnit) * 100);
              return (
                <div key={cat.kategori} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#0A1E47] font-semibold truncate">
                      {cat.kategori}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-medium text-[#3E557E]">
                      {cat.unitTotal} unit
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[#EBF2FE] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0F2D6B] to-[#3B82F6] transition-all duration-300"
                      style={{
                        width: `${cat.unitTotal > 0 ? Math.max(widthPct, 3) : 0}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Inventory Table */}
      <section className="bg-white border border-[#D8E3F4] rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D8E3F4] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0A1E47]">
              Daftar Barang Terbaru
            </h3>
            <p className="text-xs text-[#5C749E] mt-0.5">
              6 data inventaris terakhir berdasarkan tanggal pendataan
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('inventaris')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <span>Lihat Semua Data</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {recentItems.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-[#5C749E]">
              Belum ada data barang inventaris yang tercatat.
            </p>
            {isStaff && (
              <button
                type="button"
                onClick={onAddNew}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2D6B] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
              >
                Tambah Barang Pertama
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EBF2FE] border-b border-[#D8E3F4] text-xs font-bold text-[#0F2D6B]">
                    <th className="py-3 px-4">Kode Barang</th>
                    <th className="py-3 px-4">Nama Barang</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4 text-right">Jumlah</th>
                    <th className="py-3 px-4">Kondisi</th>
                    <th className="py-3 px-4">Lokasi</th>
                    <th className="py-3 px-4">Tanggal</th>
                    {isStaff && <th className="py-3 px-4 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF2FE] text-sm">
                  {recentItems.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F7FAFF] transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs text-[#2563EB] font-semibold whitespace-nowrap">
                        {item.kodeBarang}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0A1E47]">
                        {item.namaBarang}
                      </td>
                      <td className="py-3 px-4 text-[#3E557E] whitespace-nowrap">
                        {item.kategori}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0A1E47] whitespace-nowrap">
                        {item.jumlah}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <ConditionText kondisi={item.kondisi} />
                      </td>
                      <td className="py-3 px-4 text-[#3E557E]">
                        {item.lokasi}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5C749E] whitespace-nowrap tabular-nums">
                        {formatTanggalIndo(item.tanggalPendataan)}
                      </td>
                      {isStaff && (
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditItem(item)}
                              className="p-1.5 rounded-lg text-[#3E557E] hover:text-[#0F2D6B] hover:bg-[#EBF2FE] transition-colors"
                              title="Edit barang"
                              aria-label={`Edit ${item.namaBarang}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteItem(item)}
                              className="p-1.5 rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                              title="Hapus barang"
                              aria-label={`Hapus ${item.namaBarang}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[#EBF2FE]">
              {recentItems.map((item) => (
                <div key={item.id} className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono text-xs text-[#2563EB] font-semibold">
                        {item.kodeBarang}
                      </div>
                      <div className="text-sm font-bold text-[#0A1E47] mt-0.5">
                        {item.namaBarang}
                      </div>
                    </div>
                    <ConditionText kondisi={item.kondisi} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#3E557E]">
                    <span>{item.kategori}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums font-semibold text-[#0A1E47]">
                      {item.jumlah} unit
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.lokasi}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-[#5C749E] tabular-nums">
                      {formatTanggalIndo(item.tanggalPendataan)}
                    </span>
                    {isStaff && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0F2D6B] bg-[#EBF2FE] hover:bg-[#DBEAFE] transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
