import { FileText, Menu, Plus } from 'lucide-react';
import { AppView, UserRole } from '../types/inventory';

interface HeaderProps {
  activeView: AppView;
  userRole: UserRole;
  onOpenMobileMenu: () => void;
  onAddNew: () => void;
  onOpenReport: () => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  inventaris: 'Data Inventaris',
  tambah: 'Tambah Barang',
  kategori: 'Kategori Barang',
  laporan: 'Laporan Inventaris',
  pengaturan: 'Pengaturan',
};

export function Header({
  activeView,
  userRole,
  onOpenMobileMenu,
  onAddNew,
  onOpenReport,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#D8E3F4] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8 no-print">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#0F2D6B] hover:bg-[#EBF2FE] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          aria-label="Buka menu navigasi"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-display font-bold tracking-tight text-[#5C749E] hidden sm:inline whitespace-nowrap">
            INVENTARISKU
          </span>
          <span className="text-[#C5D5EC] hidden sm:inline" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-bold text-[#0A1E47] truncate">
            {VIEW_TITLES[activeView]}
          </h1>
        </div>
      </div>

      {userRole === 'staf' ? (
        <button
          type="button"
          onClick={onAddNew}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2563EB]"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Tambah Barang</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={onOpenReport}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] active:scale-[0.99] text-white text-sm font-semibold transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2563EB]"
        >
          <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Laporan PDF</span>
        </button>
      )}
    </header>
  );
}
