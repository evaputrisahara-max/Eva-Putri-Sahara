import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AddItemView } from './components/AddItemView';
import { CategoriesView } from './components/CategoriesView';
import { DashboardView } from './components/DashboardView';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { Header } from './components/Header';
import { InventoryView } from './components/InventoryView';
import { ItemFormModal } from './components/ItemFormModal';
import { LoginPage } from './components/LoginPage';
import { ReportView } from './components/ReportView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import {
  AppView,
  AuthStatusResponse,
  AuthUser,
  InventoryItem,
  KategoriBarang,
  KondisiBarang,
  PrincipalAccessInfo,
  SchoolSettings,
} from './types/inventory';
import {
  createInventoryItem,
  deleteInventoryItem,
  fetchAuthStatus,
  fetchInventory,
  fetchSchoolSettings,
  logoutAccount,
  resetDemoInventory,
  setupPrincipalAccess,
  updateCredentials,
  updateInventoryItem,
  updateSchoolSettings,
} from './utils/api';

const DEFAULT_SCHOOL_SETTINGS: SchoolSettings = {
  namaSekolah: 'SMA CENDEKIA NUSANTARA',
  alamatSekolah: 'Jl. Pendidikan Contoh No. 10, Kota Nusantara',
  namaKepalaSekolah: 'Dr. Hendra Wijaya, M.Pd.',
  nipKepalaSekolah: '19750101 200003 1 001',
  namaStafAdministrasi: 'Budi Permana, S.Pd.',
  logoDataUrl: '',
};

export default function App() {
  const [authStatus, setAuthStatus] = useState<AuthStatusResponse | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Session token held strictly in React state/memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(
    DEFAULT_SCHOOL_SETTINGS
  );
  const [envAccessCodeConfigured, setEnvAccessCodeConfigured] = useState(false);
  const [principalAccess, setPrincipalAccess] = useState<
    PrincipalAccessInfo | undefined
  >(undefined);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);

  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inventory filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKategori, setSelectedKategori] = useState<
    KategoriBarang | 'Semua'
  >('Semua');
  const [selectedKondisi, setSelectedKondisi] = useState<
    KondisiBarang | 'Semua'
  >('Semua');

  // Modal states
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<InventoryItem | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const loadAuthStatus = useCallback(async () => {
    try {
      setAuthError(null);
      const status = await fetchAuthStatus();
      setAuthStatus(status);
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Gagal terhubung ke server INVENTARISKU.'
      );
    }
  }, []);

  useEffect(() => {
    loadAuthStatus();
  }, [loadAuthStatus]);

  const loadProtectedData = useCallback(async (authToken: string) => {
    setLoadingWorkspace(true);
    try {
      const [invRes, setRes] = await Promise.all([
        fetchInventory(authToken),
        fetchSchoolSettings(authToken),
      ]);
      setItems(invRes.items);
      setSchoolSettings(setRes.settings);
      setEnvAccessCodeConfigured(setRes.envAccessCodeConfigured);
      setPrincipalAccess(setRes.principalAccess);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Gagal memuat data inventaris.'
      );
    } finally {
      setLoadingWorkspace(false);
    }
  }, [showToast]);

  const handleAuthenticated = (newToken: string, user: AuthUser) => {
    setToken(newToken);
    setCurrentUser(user);
    setActiveView('dashboard');
    loadProtectedData(newToken);
  };

  const handleLogout = async () => {
    const activeToken = token;
    setToken(null);
    setCurrentUser(null);
    setItems([]);
    setFormModalOpen(false);
    setDeletingItem(null);
    if (activeToken) {
      try {
        await logoutAccount(activeToken);
      } catch {
        // Ignore network errors on logout
      }
    }
    loadAuthStatus();
  };

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormModalOpen(true);
  };

  const handleCreateItem = async (data: Omit<InventoryItem, 'id'>) => {
    if (!token) return;
    const { item } = await createInventoryItem(token, data);
    setItems((prev) => [item, ...prev]);
    showToast(`"${item.namaBarang}" berhasil ditambahkan ke inventaris.`);
    setActiveView('inventaris');
  };

  const handleSaveModalItem = async (
    data: Omit<InventoryItem, 'id'>,
    editId?: string
  ) => {
    if (!token) return;
    if (editId) {
      const { item } = await updateInventoryItem(token, editId, data);
      setItems((prev) =>
        prev.map((existing) => (existing.id === editId ? item : existing))
      );
      showToast(`Data "${item.namaBarang}" berhasil diperbarui.`);
    } else {
      const { item } = await createInventoryItem(token, data);
      setItems((prev) => [item, ...prev]);
      showToast(`"${item.namaBarang}" berhasil ditambahkan ke inventaris.`);
    }
    setFormModalOpen(false);
    setEditingItem(null);
  };

  const handleConfirmDelete = async (id: string) => {
    if (!token) return;
    const target = items.find((i) => i.id === id);
    await deleteInventoryItem(token, id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    setDeletingItem(null);
    if (target) {
      showToast(`"${target.namaBarang}" telah dihapus dari inventaris.`);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedKategori('Semua');
    setSelectedKondisi('Semua');
  };

  const handleJumpToCondition = (kondisi: KondisiBarang) => {
    setSearchQuery('');
    setSelectedKategori('Semua');
    setSelectedKondisi(kondisi);
    setActiveView('inventaris');
  };

  const handleJumpToKategori = (kategori: KategoriBarang) => {
    setSearchQuery('');
    setSelectedKondisi('Semua');
    setSelectedKategori(kategori);
    setActiveView('inventaris');
  };

  const handleResetSampleData = async () => {
    if (!token) return;
    const res = await resetDemoInventory(token);
    setItems(res.items);
    handleResetFilters();
    showToast('Data inventaris telah dipulihkan ke data contoh.');
  };

  const handleSaveSettings = async (next: SchoolSettings) => {
    if (!token) return;
    const res = await updateSchoolSettings(token, next);
    setSchoolSettings(res.settings);
    showToast('Pengaturan logo dan identitas sekolah berhasil disimpan.');
  };

  const handleUpdateCredentials = async (payload: {
    currentPassword: string;
    newNamaLengkap?: string;
    newPassword?: string;
    newKodeAkses?: string;
  }) => {
    if (!token) return;
    const res = await updateCredentials(token, payload);
    setCurrentUser((prev) =>
      prev ? { ...prev, namaLengkap: res.namaLengkap } : prev
    );
    showToast('Kredensial login berhasil diperbarui.');
  };

  const handleSetupPrincipal = async (payload: {
    currentPassword: string;
    enabled: boolean;
    namaLengkap: string;
    newPassword?: string;
  }) => {
    if (!token) return;
    const res = await setupPrincipalAccess(token, payload);
    setPrincipalAccess(res.principalAccess);
    loadAuthStatus();
    showToast('Akses login Kepala Sekolah berhasil diperbarui.');
  };

  // Gate Dashboard & Protected Views behind authentication
  if (!token || !currentUser) {
    if (!authStatus) {
      return (
        <div className="min-h-screen bg-[#F2F6FC] text-[#0A1E47] flex items-center justify-center p-6">
          <div className="bg-white border border-[#D8E3F4] rounded-2xl p-6 max-w-sm w-full text-center shadow-xs">
            {authError ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#B91C1C]">{authError}</p>
                <button
                  type="button"
                  onClick={loadAuthStatus}
                  className="px-4 py-2 rounded-xl bg-[#0F2D6B] text-white text-xs font-semibold"
                >
                  Coba Lagi
                </button>
              </div>
            ) : (
              <p className="text-sm text-[#3E557E]">Memuat INVENTARISKU...</p>
            )}
          </div>
        </div>
      );
    }

    return (
      <LoginPage authStatus={authStatus} onAuthenticated={handleAuthenticated} />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F2F6FC] text-[#0A1E47]">
      <Sidebar
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={handleLogout}
        totalItems={items.length}
        schoolSettings={schoolSettings}
        userName={currentUser.namaLengkap}
        userRole={currentUser.role}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeView={activeView}
          userRole={currentUser.role}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onAddNew={handleOpenAddModal}
          onOpenReport={() => setActiveView('laporan')}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {loadingWorkspace ? (
            <div className="bg-white border border-[#D8E3F4] rounded-2xl p-10 text-center text-sm text-[#5C749E]">
              Memuat data inventaris sekolah...
            </div>
          ) : (
            <>
              {activeView === 'dashboard' && (
                <DashboardView
                  items={items}
                  schoolSettings={schoolSettings}
                  userName={currentUser.namaLengkap}
                  userRole={currentUser.role}
                  onNavigate={setActiveView}
                  onFilterByCondition={handleJumpToCondition}
                  onEditItem={handleOpenEditModal}
                  onDeleteItem={(item) => setDeletingItem(item)}
                  onAddNew={handleOpenAddModal}
                />
              )}

              {activeView === 'inventaris' && (
                <InventoryView
                  items={items}
                  userRole={currentUser.role}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedKategori={selectedKategori}
                  onKategoriChange={setSelectedKategori}
                  selectedKondisi={selectedKondisi}
                  onKondisiChange={setSelectedKondisi}
                  onResetFilters={handleResetFilters}
                  onAddNew={handleOpenAddModal}
                  onEditItem={handleOpenEditModal}
                  onDeleteItem={(item) => setDeletingItem(item)}
                  onResetSampleData={handleResetSampleData}
                />
              )}

              {activeView === 'tambah' && currentUser.role === 'staf' && (
                <AddItemView
                  existingItems={items}
                  onCreateItem={handleCreateItem}
                  onCancel={() => setActiveView('inventaris')}
                />
              )}

              {activeView === 'kategori' && (
                <CategoriesView
                  items={items}
                  onSelectCategory={handleJumpToKategori}
                />
              )}

              {activeView === 'laporan' && (
                <ReportView
                  items={items}
                  schoolSettings={schoolSettings}
                  userName={currentUser.namaLengkap}
                  onNotify={showToast}
                />
              )}

              {activeView === 'pengaturan' && (
                <SettingsView
                  schoolSettings={schoolSettings}
                  currentUserName={currentUser.namaLengkap}
                  userRole={currentUser.role}
                  principalAccess={principalAccess}
                  envAccessCodeConfigured={envAccessCodeConfigured}
                  onSaveSettings={handleSaveSettings}
                  onUpdateCredentials={handleUpdateCredentials}
                  onSetupPrincipal={handleSetupPrincipal}
                />
              )}
            </>
          )}
        </main>
      </div>

      {currentUser.role === 'staf' && (
        <>
          <ItemFormModal
            isOpen={formModalOpen}
            editingItem={editingItem}
            existingItems={items}
            onClose={() => {
              setFormModalOpen(false);
              setEditingItem(null);
            }}
            onSave={handleSaveModalItem}
          />

          <DeleteConfirmModal
            item={deletingItem}
            onCancel={() => setDeletingItem(null)}
            onConfirm={handleConfirmDelete}
          />
        </>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 bg-[#0F2D6B] text-white px-4 py-3 rounded-xl shadow-lg text-sm max-w-sm no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="p-1 rounded text-white/70 hover:text-white"
            aria-label="Tutup notifikasi"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
