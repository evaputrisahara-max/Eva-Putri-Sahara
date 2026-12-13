import React, { useState } from 'react';
import { CheckCircle2, PlusCircle } from 'lucide-react';
import {
  InventoryItem,
  KATEGORI_LIST,
  KONDISI_LIST,
  KategoriBarang,
  KondisiBarang,
  LOKASI_SARAN,
  suggestNextKodeBarang,
} from '../types/inventory';

interface AddItemViewProps {
  existingItems: InventoryItem[];
  onCreateItem: (data: Omit<InventoryItem, 'id'>) => Promise<void>;
  onCancel: () => void;
}

export function AddItemView({
  existingItems,
  onCreateItem,
  onCancel,
}: AddItemViewProps) {
  const todayISO = new Date().toISOString().slice(0, 10);

  const [kategori, setKategori] = useState<KategoriBarang>('Meja');
  const [kodeBarang, setKodeBarang] = useState(() =>
    suggestNextKodeBarang('Meja', existingItems)
  );
  const [kodeManualEdited, setKodeManualEdited] = useState(false);
  const [namaBarang, setNamaBarang] = useState('');
  const [jumlah, setJumlah] = useState('1');
  const [kondisi, setKondisi] = useState<KondisiBarang>('Baik');
  const [lokasi, setLokasi] = useState('');
  const [tanggalPendataan, setTanggalPendataan] = useState(todayISO);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleKategoriChange = (newKat: KategoriBarang) => {
    setKategori(newKat);
    if (!kodeManualEdited) {
      setKodeBarang(suggestNextKodeBarang(newKat, existingItems));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedKode = kodeBarang.trim().toUpperCase();
    const trimmedNama = namaBarang.trim();
    const trimmedLokasi = lokasi.trim();
    const parsedJumlah = parseInt(jumlah, 10);

    if (!trimmedKode) {
      setError('Kode barang wajib diisi.');
      return;
    }
    if (!trimmedNama) {
      setError('Nama barang wajib diisi.');
      return;
    }
    if (Number.isNaN(parsedJumlah) || parsedJumlah < 1) {
      setError('Jumlah barang minimal 1 unit.');
      return;
    }
    if (!trimmedLokasi) {
      setError('Lokasi barang wajib diisi.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateItem({
        kodeBarang: trimmedKode,
        namaBarang: trimmedNama,
        kategori,
        jumlah: parsedJumlah,
        kondisi,
        lokasi: trimmedLokasi,
        tanggalPendataan,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menyimpan data barang.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0A1E47]">
          Tambah Data Inventaris Barang
        </h2>
        <p className="text-sm text-[#5C749E] mt-1">
          Catat pengadaan atau pendataan aset sarana prasarana sekolah baru ke dalam sistem.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#D8E3F4] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5"
      >
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="add-kode-barang"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Kode Barang
            </label>
            <input
              id="add-kode-barang"
              type="text"
              value={kodeBarang}
              onChange={(e) => {
                setKodeBarang(e.target.value);
                setKodeManualEdited(true);
              }}
              placeholder="Contoh: INV-MJ-003"
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] font-mono text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="add-kategori-barang"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Kategori Barang
            </label>
            <select
              id="add-kategori-barang"
              value={kategori}
              onChange={(e) =>
                handleKategoriChange(e.target.value as KategoriBarang)
              }
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            >
              {KATEGORI_LIST.map((kat) => (
                <option key={kat} value={kat}>
                  {kat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="add-nama-barang"
            className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
          >
            Nama Barang
          </label>
          <input
            id="add-nama-barang"
            type="text"
            value={namaBarang}
            onChange={(e) => setNamaBarang(e.target.value)}
            placeholder="Contoh: Meja Siswa Kayu Jati"
            className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE]"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="add-jumlah-barang"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Jumlah Barang (Unit)
            </label>
            <input
              id="add-jumlah-barang"
              type="number"
              min={1}
              step={1}
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] font-mono tabular-nums text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="add-tanggal-pendataan"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Tanggal Pendataan
            </label>
            <input
              id="add-tanggal-pendataan"
              type="date"
              value={tanggalPendataan}
              onChange={(e) => setTanggalPendataan(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              required
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-[#1E3A6E] mb-1.5">
            Kondisi Barang
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {KONDISI_LIST.map((opt) => {
              const selected = kondisi === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setKondisi(opt)}
                  className={`h-11 px-3 rounded-xl border text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
                    selected
                      ? opt === 'Baik'
                        ? 'bg-[#ECFDF5] border-[#16A34A] text-[#15803D]'
                        : opt === 'Rusak Ringan'
                          ? 'bg-[#FFFBEB] border-[#D97706] text-[#B45309]'
                          : 'bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]'
                      : 'bg-[#F7FAFF] border-[#C5D5EC] text-[#3E557E] hover:bg-[#EBF2FE]'
                  }`}
                >
                  {selected && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="add-lokasi-barang"
            className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
          >
            Lokasi Barang
          </label>
          <input
            id="add-lokasi-barang"
            type="text"
            list="add-lokasi-saran"
            value={lokasi}
            onChange={(e) => setLokasi(e.target.value)}
            placeholder="Contoh: Ruang Kelas 7A, Lab Komputer 1"
            className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            required
          />
          <datalist id="add-lokasi-saran">
            {LOKASI_SARAN.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </div>

        <div className="pt-4 border-t border-[#D8E3F4] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-[#C5D5EC] bg-white hover:bg-[#EBF2FE] text-sm font-semibold text-[#3E557E] transition-colors"
          >
            Kembali
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Menyimpan...' : 'Simpan Barang'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
