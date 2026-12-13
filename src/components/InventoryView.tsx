import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  InventoryItem,
  KATEGORI_LIST,
  KONDISI_LIST,
  KategoriBarang,
  KondisiBarang,
  UserRole,
  formatTanggalIndo,
} from '../types/inventory';
import { ConditionText } from './ConditionText';

export type SortOption = 'terbaru' | 'kode' | 'nama' | 'jumlah';

interface InventoryViewProps {
  items: InventoryItem[];
  userRole: UserRole;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedKategori: KategoriBarang | 'Semua';
  onKategoriChange: (value: KategoriBarang | 'Semua') => void;
  selectedKondisi: KondisiBarang | 'Semua';
  onKondisiChange: (value: KondisiBarang | 'Semua') => void;
  onResetFilters: () => void;
  onAddNew: () => void;
  onEditItem: (item: InventoryItem) => void;
  onDeleteItem: (item: InventoryItem) => void;
  onResetSampleData: () => void;
}

export function InventoryView({
  items,
  userRole,
  searchQuery,
  onSearchChange,
  selectedKategori,
  onKategoriChange,
  selectedKondisi,
  onKondisiChange,
  onResetFilters,
  onAddNew,
  onEditItem,
  onDeleteItem,
  onResetSampleData,
}: InventoryViewProps) {
  const isStaff = userRole === 'staf';
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');
  const [confirmResetSample, setConfirmResetSample] = useState(false);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchesSearch =
        !q ||
        item.kodeBarang.toLowerCase().includes(q) ||
        item.namaBarang.toLowerCase().includes(q) ||
        item.lokasi.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q);
      const matchesKategori =
        selectedKategori === 'Semua' || item.kategori === selectedKategori;
      const matchesKondisi =
        selectedKondisi === 'Semua' || item.kondisi === selectedKondisi;
      return matchesSearch && matchesKategori && matchesKondisi;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'kode') return a.kodeBarang.localeCompare(b.kodeBarang);
      if (sortBy === 'nama') return a.namaBarang.localeCompare(b.namaBarang);
      if (sortBy === 'jumlah') return b.jumlah - a.jumlah;
      return b.tanggalPendataan.localeCompare(a.tanggalPendataan);
    });
  }, [items, searchQuery, selectedKategori, selectedKondisi, sortBy]);

  const filteredTotalUnit = useMemo(
    () => filteredItems.reduce((sum, item) => sum + item.jumlah, 0),
    [filteredItems]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedKategori !== 'Semua' ||
    selectedKondisi !== 'Semua';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0A1E47]">
            Data Inventaris Barang
          </h2>
          <p className="text-sm text-[#5C749E] mt-1">
            {isStaff
              ? 'Cari, filter, tambah, ubah, atau hapus catatan aset barang sekolah.'
              : 'Pantau, cari, dan filter daftar lengkap aset barang sekolah (Mode Pantau Kepala Sekolah).'}
          </p>
        </div>

        {isStaff && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {!confirmResetSample ? (
              <button
                type="button"
                onClick={() => setConfirmResetSample(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#C5D5EC] bg-white hover:bg-[#EBF2FE] text-xs font-semibold text-[#3E557E] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pulihkan Data Contoh</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-white border border-[#C5D5EC] rounded-xl px-3 py-1.5 shadow-xs">
                <span className="text-xs text-[#0A1E47] whitespace-nowrap">
                  Reset ke data contoh?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmResetSample(false);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#0F2D6B] text-white text-xs font-semibold hover:bg-[#1D4ED8]"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetSample(false)}
                  className="px-2 py-1 rounded-lg text-xs text-[#5C749E] hover:bg-[#EBF2FE]"
                >
                  Batal
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-[#D8E3F4] rounded-2xl p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search
              className="w-4 h-4 text-[#5C749E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari kode, nama barang, atau lokasi..."
              aria-label="Cari data barang"
              className="w-full h-10 pl-10 pr-9 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] placeholder:text-[#8CA1C4] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[#5C749E] hover:text-[#0A1E47]"
                aria-label="Hapus pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <select
              value={selectedKategori}
              onChange={(e) =>
                onKategoriChange(e.target.value as KategoriBarang | 'Semua')
              }
              aria-label="Filter kategori barang"
              className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            >
              <option value="Semua">Semua Kategori Barang</option>
              {KATEGORI_LIST.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 relative">
            <ArrowUpDown
              className="w-4 h-4 text-[#5C749E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Urutkan data"
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            >
              <option value="terbaru">Urutkan: Terbaru</option>
              <option value="kode">Urutkan: Kode (A–Z)</option>
              <option value="nama">Urutkan: Nama (A–Z)</option>
              <option value="jumlah">Urutkan: Jumlah Terbanyak</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#EBF2FE]">
          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#EBF2FE] rounded-xl self-start"
            role="group"
            aria-label="Filter kondisi barang"
          >
            {(['Semua', ...KONDISI_LIST] as const).map((kondisi) => {
              const active = selectedKondisi === kondisi;
              return (
                <button
                  key={kondisi}
                  type="button"
                  onClick={() => onKondisiChange(kondisi)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0F2D6B] text-white shadow-xs'
                      : 'text-[#3E557E] hover:text-[#0F2D6B]'
                  }`}
                >
                  {kondisi === 'Semua' ? 'Semua Kondisi' : kondisi}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5C749E] tabular-nums">
            <span>
              Menampilkan <strong className="text-[#0A1E47]">{filteredItems.length}</strong> dari{' '}
              {items.length} entri ·{' '}
              <strong className="text-[#0A1E47]">
                {filteredTotalUnit.toLocaleString('id-ID')}
              </strong>{' '}
              unit
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="text-[#2563EB] hover:text-[#1D4ED8] font-semibold underline underline-offset-2 whitespace-nowrap"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Data Table / Empty State */}
      <div className="bg-white border border-[#D8E3F4] rounded-2xl shadow-xs overflow-hidden">
        {items.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold text-[#0A1E47]">
              Data inventaris masih kosong
            </p>
            <p className="text-sm text-[#5C749E] mt-1">
              {isStaff
                ? 'Mulai catat barang sarana dan prasarana sekolah Anda sekarang.'
                : 'Belum ada data barang yang dicatat oleh Staf Administrasi Sarpras.'}
            </p>
            {isStaff && (
              <button
                type="button"
                onClick={onAddNew}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Tambah Barang Pertama</span>
              </button>
            )}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-base font-semibold text-[#0A1E47]">
              Tidak ada barang yang cocok
            </p>
            <p className="text-sm text-[#5C749E] mt-1">
              Coba ubah kata kunci pencarian atau setel ulang filter kategori dan kondisi.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] hover:bg-[#EBF2FE] text-[#0F2D6B] text-sm font-semibold transition-colors"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EBF2FE] border-b border-[#D8E3F4] text-xs font-bold text-[#0F2D6B]">
                    <th className="py-3 px-4 w-12 text-center">No</th>
                    <th className="py-3 px-4">Kode Barang</th>
                    <th className="py-3 px-4">Nama Barang</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4 text-right">Jumlah</th>
                    <th className="py-3 px-4">Kondisi</th>
                    <th className="py-3 px-4">Lokasi</th>
                    <th className="py-3 px-4">Tanggal Pendataan</th>
                    {isStaff && <th className="py-3 px-4 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBF2FE] text-sm">
                  {filteredItems.map((item, idx) => (
                    <tr
                      key={item.id}
                      className="hover:bg-[#F7FAFF] transition-colors"
                    >
                      <td className="py-3 px-4 text-center text-xs text-[#5C749E] font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#2563EB] whitespace-nowrap">
                        {item.kodeBarang}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#0A1E47]">
                        {item.namaBarang}
                      </td>
                      <td className="py-3 px-4 text-[#3E557E] whitespace-nowrap">
                        {item.kategori}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0A1E47] whitespace-nowrap">
                        {item.jumlah.toLocaleString('id-ID')}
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
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#0F2D6B] hover:bg-[#EBF2FE] transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteItem(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-[#EBF2FE] border-t border-[#D8E3F4] text-xs font-bold text-[#0F2D6B]">
                    <td colSpan={4} className="py-3 px-4 text-right">
                      Total Unit Terfilter
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-sm">
                      {filteredTotalUnit.toLocaleString('id-ID')}
                    </td>
                    <td colSpan={isStaff ? 4 : 3} className="py-3 px-4 text-[#3E557E] font-normal">
                      unit dari {filteredItems.length} entri barang
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="md:hidden divide-y divide-[#EBF2FE]">
              {filteredItems.map((item) => (
                <div key={item.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-[#2563EB]">
                        {item.kodeBarang}
                      </div>
                      <h3 className="text-sm font-bold text-[#0A1E47] mt-0.5">
                        {item.namaBarang}
                      </h3>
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
                      Pendataan: {formatTanggalIndo(item.tanggalPendataan)}
                    </span>
                    {isStaff && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEditItem(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0F2D6B] bg-[#EBF2FE] hover:bg-[#DBEAFE] transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
