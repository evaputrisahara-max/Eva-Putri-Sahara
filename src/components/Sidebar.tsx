import {
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Package,
  PlusCircle,
  Settings,
  X,
} from 'lucide-react';
import { AppView, SchoolSettings, UserRole } from '../types/inventory';
import { SchoolLogo } from './SchoolLogo';

interface SidebarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  totalItems: number;
  schoolSettings: SchoolSettings;
  userName: string;
  userRole: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: AppView;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventaris', label: 'Data Inventaris', icon: Package },
  { id: 'tambah', label: 'Tambah Barang', icon: PlusCircle },
  { id: 'kategori', label: 'Kategori Barang', icon: FolderKanban },
  { id: 'laporan', label: 'Laporan Inventaris', icon: FileText },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

export function Sidebar({
  activeView,
  onNavigate,
  onLogout,
  totalItems,
  schoolSettings,
  userName,
  userRole,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const visibleNavItems =
    userRole === 'kepala_sekolah'
      ? NAV_ITEMS.filter((item) => item.id !== 'tambah')
      : NAV_ITEMS;

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0B2354] to-[#12367E] text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-white/15">
        <div className="flex items-center gap-3 min-w-0">
          <SchoolLogo
            logoDataUrl={schoolSettings.logoDataUrl}
            schoolName={schoolSettings.namaSekolah}
            size="sm"
          />
          <div className="min-w-0">
            <div className="font-display text-sm font-extrabold tracking-tight text-white truncate">
              INVENTARISKU
            </div>
            <div className="text-[11px] font-medium text-[#BFDBFE] truncate">
              {schoolSettings.namaSekolah}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-lg text-[#DBEAFE] hover:bg-white/10 transition-colors"
          aria-label="Tutup menu navigasi"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Menu Utama">
        {visibleNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                isActive
                  ? 'bg-white text-[#0F2D6B] font-semibold shadow-xs'
                  : 'text-[#DBEAFE] hover:bg-white/12 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 whitespace-nowrap">
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {item.id === 'inventaris' && (
                <span
                  className={`text-xs font-mono tabular-nums ${
                    isActive ? 'text-[#2563EB] font-semibold' : 'text-[#93C5FD]'
                  }`}
                >
                  {totalItems}
                </span>
              )}
            </button>
          );
        })}

        {/* 7. Logout */}
        <div className="pt-3 mt-3 border-t border-white/15">
          <button
            type="button"
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#FECACA] hover:bg-[#DC2626]/20 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F87171]"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {/* Logged-in User Footer */}
      <div className="px-5 py-4 border-t border-white/15 bg-[#081A40]/50">
        <div className="text-xs font-semibold text-white truncate">
          {userName}
        </div>
        <div className="text-[11px] text-[#93C5FD] mt-0.5">
          {userRole === 'kepala_sekolah'
            ? 'Kepala Sekolah'
            : 'Staf Sarana & Prasarana'}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 no-print">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Navigasi Inventarisku"
        >
          <div
            className="fixed inset-0 bg-[#0A1E47]/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[82vw] z-10 shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
