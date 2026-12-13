import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  InventoryItem,
  KATEGORI_LIST,
  KategoriBarang,
} from '../types/inventory';

interface CategoriesViewProps {
  items: InventoryItem[];
  onSelectCategory: (kategori: KategoriBarang) => void;
}

export function CategoriesView({
  items,
  onSelectCategory,
}: CategoriesViewProps) {
  const categoryCards = useMemo(() => {
    return KATEGORI_LIST.map((kategori) => {
      const catItems = items.filter((i) => i.kategori === kategori);
      const baik = catItems
        .filter((i) => i.kondisi === 'Baik')
        .reduce((s, i) => s + i.jumlah, 0);
      const ringan = catItems
        .filter((i) => i.kondisi === 'Rusak Ringan')
        .reduce((s, i) => s + i.jumlah, 0);
      const berat = catItems
        .filter((i) => i.kondisi === 'Rusak Berat')
        .reduce((s, i) => s + i.jumlah, 0);
      const total = baik + ringan + berat;
      return {
        kategori,
        entri: catItems.length,
        baik,
        ringan,
        berat,
        total,
      };
    });
  }, [items]);

  const maxTotal = Math.max(1, ...categoryCards.map((c) => c.total));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0A1E47]">
          Kategori Barang Inventaris
        </h2>
        <p className="text-sm text-[#5C749E] mt-1">
          Ringkasan jumlah barang dan kondisi berdasarkan 7 kelompok kategori sarana prasarana sekolah.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categoryCards.map((cat) => {
          const baikPct = cat.total > 0 ? Math.round((cat.baik / cat.total) * 100) : 0;
          const scalePct = Math.round((cat.total / maxTotal) * 100);
          return (
            <button
              key={cat.kategori}
              type="button"
              onClick={() => onSelectCategory(cat.kategori)}
              className="text-left bg-white border border-[#D8E3F4] hover:border-[#2563EB] rounded-2xl p-5 shadow-xs transition-all flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div>
                  <h3 className="font-display text-base font-bold text-[#0A1E47]">
                    {cat.kategori}
                  </h3>
                  <div className="text-xs text-[#5C749E] mt-0.5 tabular-nums">
                    {cat.entri} entri pendataan
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-2xl font-extrabold text-[#0F2D6B] tabular-nums">
                    {cat.total}
                  </div>
                  <div className="text-[11px] text-[#5C749E]">total unit</div>
                </div>
              </div>

              <div className="w-full space-y-2">
                <div className="h-2.5 w-full rounded-full bg-[#EBF2FE] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0F2D6B] to-[#3B82F6]"
                    style={{ width: `${cat.total > 0 ? Math.max(scalePct, 4) : 0}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs text-[#3E557E] font-mono tabular-nums">
                  <span>Baik: {cat.baik}</span>
                  <span>Ringan: {cat.ringan}</span>
                  <span>Berat: {cat.berat}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EBF2FE] w-full flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                <span>{baikPct}% kondisi baik</span>
                <span className="inline-flex items-center gap-1">
                  <span>Lihat Daftar</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
