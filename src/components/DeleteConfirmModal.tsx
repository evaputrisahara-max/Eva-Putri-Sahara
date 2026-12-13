import { useEffect, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { InventoryItem } from '../types/inventory';

interface DeleteConfirmModalProps {
  item: InventoryItem | null;
  onCancel: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteConfirmModal({
  item,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!item) return;
    setDeleting(false);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onCancel]);

  if (!item) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm(item.id);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1E47]/45 backdrop-blur-[1px] no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
    >
      <div className="bg-white border border-[#D8E3F4] rounded-2xl w-full max-w-md p-6 shadow-xl">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#B91C1C] flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2
              id="delete-confirm-title"
              className="font-display text-base font-bold text-[#0A1E47]"
            >
              Konfirmasi Hapus Barang
            </h2>
            <p className="text-sm text-[#3E557E] mt-1">
              Apakah Anda yakin ingin menghapus data barang berikut dari daftar inventaris?
            </p>
          </div>
        </div>

        <div className="mt-4 p-3.5 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4] text-xs space-y-1">
          <div className="font-mono font-semibold text-[#2563EB]">
            {item.kodeBarang}
          </div>
          <div className="text-sm font-semibold text-[#0A1E47]">
            {item.namaBarang}
          </div>
          <div className="text-[#5C749E]">
            {item.kategori} · {item.jumlah} unit · {item.lokasi}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="px-4 py-2 rounded-xl border border-[#C5D5EC] bg-white hover:bg-[#EBF2FE] text-sm font-medium text-[#3E557E] transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="px-4 py-2 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] disabled:opacity-60 text-white text-sm font-medium transition-colors"
          >
            {deleting ? 'Menghapus...' : 'Ya, Hapus Data'}
          </button>
        </div>
      </div>
    </div>
  );
}
