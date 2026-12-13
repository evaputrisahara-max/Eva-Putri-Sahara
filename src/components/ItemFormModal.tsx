import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  InventoryItem,
  KATEGORI_LIST,
  KONDISI_LIST,
  KategoriBarang,
  KondisiBarang,
  LOKASI_SARAN,
  suggestNextKodeBarang,
} from '../types/inventory';

interface ItemFormModalProps {
  isOpen: boolean;
  editingItem: InventoryItem | null;
  existingItems: InventoryItem[];
  onClose: () => void;
  onSave: (data: Omit<InventoryItem, 'id'>, editId?: string) => Promise<void>;
}

export function ItemFormModal({
  isOpen,
  editingItem,
  existingItems,
  onClose,
  onSave,
}: ItemFormModalProps) {
  const todayISO = new Date().toISOString().slice(0, 10);

  const [kodeBarang, setKodeBarang] = useState('');
  const [kodeManualEdited, setKodeManualEdited] = useState(false);
  const [namaBarang, setNamaBarang] = useState('');
  const [kategori, setKategori] = useState<KategoriBarang>('Meja');
  const [jumlah, setJumlah] = useState<string>('1');
  const [kondisi, setKondisi] = useState<KondisiBarang>('Baik');
  const [lokasi, setLokasi] = useState('');
  const [tanggalPendataan, setTanggalPendataan] = useState(todayISO);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (editingItem) {
      setKodeBarang(editingItem.kodeBarang);
      setKodeManualEdited(true);
      setNamaBarang(editingItem.namaBarang);
      setKategori(editingItem.kategori);
      setJumlah(String(editingItem.jumlah));
      setKondisi(editingItem.kondisi);
      setLokasi(editingItem.lokasi);
      setTanggalPendataan(editingItem.tanggalPendataan);
    } else {
      const defaultKat: KategoriBarang = 'Meja';
      setKategori(defaultKat);
      setKodeBarang(suggestNextKodeBarang(defaultKat, existingItems));
      setKodeManualEdited(false);
      setNamaBarang('');
      setJumlah('1');
      setKondisi('Baik');
      setLokasi('');
      setTanggalPendataan(new Date().toISOString().slice(0, 10));
    }
  }, [isOpen, editingItem, existingItems]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleKategoriChange = (newKategori: KategoriBarang) => {
    setKategori(newKategori);
    if (!editingItem && !kodeManualEdited) {
      setKodeBarang(suggestNextKodeBarang(newKategori, existingItems));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedKode = kodeBarang.trim().toUpperCase();
    const trimmedNama = namaBarang.trim();
    const trimmedLokasi = lokasi.trim();
    const parsedJumlah = parseInt(jumlah, 10);

    if (!trimmedKode) {
      setError('Kode Barang wajib diisi.');
      return;
    }

    const duplicate = existingItems.find(
      (item) =>
        item.kodeBarang.toUpperCase() === trimmedKode &&
        item.id !== editingItem?.id
    );
    if (duplicate) {
      setError(
        `Kode Barang "${trimmedKode}" sudah digunakan oleh "${duplicate.namaBarang}".`
      );
      return;
    }

    if (!trimmedNama) {
      setError('Nama Barang wajib diisi.');
      return;
    }

    if (Number.isNaN(parsedJumlah) || parsedJumlah < 1) {
      setError('Jumlah Barang harus berupa angka minimal 1 unit.');
      return;
    }

    if (!trimmedLokasi) {
      setError('Lokasi Barang wajib diisi.');
      return;
    }

    if (!tanggalPendataan) {
      setError('Tanggal Pendataan wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSave(
        {
          kodeBarang: trimmedKode,
          namaBarang: trimmedNama,
          kategori,
          jumlah: parsedJumlah,
          kondisi,
          lokasi: trimmedLokasi,
          tanggalPendataan,
        },
        editingItem?.id
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1E47]/45 backdrop-blur-[1px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-form-title"
    >
      <div className="bg-white border border-[#D8E3F4] rounded-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D8E3F4] sticky top-0 bg-white z-10">
          <div>
            <h2 id="modal-form-title" className="font-display text-lg font-bold text-[#0A1E47]">
              {editingItem ? 'Edit Data Barang' : 'Tambah Data Barang Baru'}
            </h2>
            <p className="text-xs text-[#5C749E] mt-0.5">
              Lengkapi seluruh kolom pendataan inventaris sekolah di bawah ini.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[#5C749E] hover:bg-[#EBF2FE] hover:text-[#0F2D6B] transition-colors"
            aria-label="Tutup formulir"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="kode-barang"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Kode Barang
              </label>
              <input
                id="kode-barang"
                type="text"
                value={kodeBarang}
                onChange={(e) => {
                  setKodeBarang(e.target.value);
                  setKodeManualEdited(true);
                }}
                placeholder="Contoh: INV-MJ-001"
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] font-mono text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="kategori-barang"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Kategori Barang
              </label>
              <select
                id="kategori-barang"
                value={kategori}
                onChange={(e) =>
                  handleKategoriChange(e.target.value as KategoriBarang)
                }
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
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
              htmlFor="nama-barang"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Nama Barang
            </label>
            <input
              id="nama-barang"
              type="text"
              value={namaBarang}
              onChange={(e) => setNamaBarang(e.target.value)}
              placeholder="Contoh: Meja Siswa Kayu Jati"
              className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="jumlah-barang"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Jumlah Barang (Unit)
              </label>
              <input
                id="jumlah-barang"
                type="number"
                min={1}
                step={1}
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] font-mono tabular-nums text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="tanggal-pendataan"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Tanggal Pendataan
              </label>
              <input
                id="tanggal-pendataan"
                type="date"
                value={tanggalPendataan}
                onChange={(e) => setTanggalPendataan(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required
              />
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#1E3A6E] mb-1.5">
              Kondisi Barang
            </span>
            <div className="grid grid-cols-3 gap-2">
              {KONDISI_LIST.map((opt) => {
                const selected = kondisi === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setKondisi(opt)}
                    className={`h-10 px-2 rounded-xl border text-xs font-medium transition-colors ${
                      selected
                        ? opt === 'Baik'
                          ? 'bg-[#ECFDF5] border-[#16A34A] text-[#15803D]'
                          : opt === 'Rusak Ringan'
                            ? 'bg-[#FFFBEB] border-[#D97706] text-[#B45309]'
                            : 'bg-[#FEF2F2] border-[#DC2626] text-[#B91C1C]'
                        : 'bg-[#F7FAFF] border-[#C5D5EC] text-[#3E557E] hover:bg-[#EBF2FE]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="lokasi-barang"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Lokasi Barang
            </label>
            <input
              id="lokasi-barang"
              type="text"
              list="daftar-lokasi-saran"
              value={lokasi}
              onChange={(e) => setLokasi(e.target.value)}
              placeholder="Contoh: Ruang Kelas 7A, Lab Komputer 1"
              className="w-full h-10 px-3 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              required
            />
            <datalist id="daftar-lokasi-saran">
              {LOKASI_SARAN.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div className="pt-4 border-t border-[#D8E3F4] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#C5D5EC] bg-white hover:bg-[#EBF2FE] text-sm font-medium text-[#3E557E] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              {submitting
                ? 'Menyimpan...'
                : editingItem
                  ? 'Simpan Perubahan'
                  : 'Simpan Barang'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
