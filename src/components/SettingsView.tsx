import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  PrincipalAccessInfo,
  SchoolSettings,
  UserRole,
} from '../types/inventory';
import { SchoolLogo } from './SchoolLogo';

interface SettingsViewProps {
  schoolSettings: SchoolSettings;
  currentUserName: string;
  userRole: UserRole;
  principalAccess?: PrincipalAccessInfo;
  envAccessCodeConfigured: boolean;
  onSaveSettings: (next: SchoolSettings) => Promise<void>;
  onUpdateCredentials: (payload: {
    currentPassword: string;
    newNamaLengkap?: string;
    newPassword?: string;
    newKodeAkses?: string;
  }) => Promise<void>;
  onSetupPrincipal: (payload: {
    currentPassword: string;
    enabled: boolean;
    namaLengkap: string;
    newPassword?: string;
  }) => Promise<void>;
}

export function SettingsView({
  schoolSettings,
  currentUserName,
  userRole,
  principalAccess,
  envAccessCodeConfigured,
  onSaveSettings,
  onUpdateCredentials,
  onSetupPrincipal,
}: SettingsViewProps) {
  const isStaff = userRole === 'staf';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState<SchoolSettings>(schoolSettings);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Own credentials state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newNamaLengkap, setNewNamaLengkap] = useState(currentUserName);
  const [newPassword, setNewPassword] = useState('');
  const [newKodeAkses, setNewKodeAkses] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [credError, setCredError] = useState<string | null>(null);
  const [savingCreds, setSavingCreds] = useState(false);

  // Principal access state (managed by staff)
  const [principalEnabled, setPrincipalEnabled] = useState(
    principalAccess?.enabled ?? true
  );
  const [principalNama, setPrincipalNama] = useState(
    principalAccess?.namaLengkap || schoolSettings.namaKepalaSekolah
  );
  const [principalPassword, setPrincipalPassword] = useState('');
  const [staffConfirmPassword, setStaffConfirmPassword] = useState('');
  const [showPrincipalPass, setShowPrincipalPass] = useState(false);
  const [principalError, setPrincipalError] = useState<string | null>(null);
  const [savingPrincipal, setSavingPrincipal] = useState(false);

  useEffect(() => {
    setForm(schoolSettings);
  }, [schoolSettings]);

  useEffect(() => {
    setNewNamaLengkap(currentUserName);
  }, [currentUserName]);

  useEffect(() => {
    if (principalAccess) {
      setPrincipalEnabled(principalAccess.enabled);
      setPrincipalNama(
        principalAccess.namaLengkap || schoolSettings.namaKepalaSekolah
      );
    }
  }, [principalAccess, schoolSettings.namaKepalaSekolah]);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setLogoError('Format file harus PNG, JPG, atau WEBP.');
      return;
    }

    if (file.size > 500 * 1024) {
      setLogoError('Ukuran file logo maksimal 500 KB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogoError(null);
    setSavingSettings(true);
    try {
      await onSaveSettings({
        namaSekolah: form.namaSekolah.trim(),
        alamatSekolah: form.alamatSekolah.trim(),
        namaKepalaSekolah: form.namaKepalaSekolah.trim(),
        nipKepalaSekolah: form.nipKepalaSekolah.trim(),
        namaStafAdministrasi: form.namaStafAdministrasi.trim(),
        logoDataUrl: form.logoDataUrl,
      });
    } catch (err) {
      setLogoError(
        err instanceof Error ? err.message : 'Gagal menyimpan pengaturan sekolah.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCredsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCredError(null);
    if (!currentPassword) {
      setCredError('Masukkan password saat ini untuk mengonfirmasi perubahan.');
      return;
    }

    setSavingCreds(true);
    try {
      await onUpdateCredentials({
        currentPassword,
        newNamaLengkap: newNamaLengkap.trim() || undefined,
        newPassword: newPassword || undefined,
        newKodeAkses: isStaff ? newKodeAkses.trim() || undefined : undefined,
      });
      setCurrentPassword('');
      setNewPassword('');
      setNewKodeAkses('');
    } catch (err) {
      setCredError(
        err instanceof Error ? err.message : 'Gagal memperbarui kredensial.'
      );
    } finally {
      setSavingCreds(false);
    }
  };

  const handlePrincipalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPrincipalError(null);

    if (!staffConfirmPassword) {
      setPrincipalError(
        'Masukkan Password Staf Administrasi saat ini untuk mengonfirmasi perubahan akses Kepala Sekolah.'
      );
      return;
    }

    if (!principalAccess?.claimed && !principalPassword) {
      setPrincipalError(
        'Masukkan password awal untuk mengaktifkan akun Kepala Sekolah.'
      );
      return;
    }

    setSavingPrincipal(true);
    try {
      await onSetupPrincipal({
        currentPassword: staffConfirmPassword,
        enabled: principalEnabled,
        namaLengkap: principalNama.trim(),
        newPassword: principalPassword || undefined,
      });
      setStaffConfirmPassword('');
      setPrincipalPassword('');
    } catch (err) {
      setPrincipalError(
        err instanceof Error
          ? err.message
          : 'Gagal memperbarui akses login Kepala Sekolah.'
      );
    } finally {
      setSavingPrincipal(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0A1E47]">
          {isStaff ? 'Pengaturan Sekolah & Akses Akun' : 'Pengaturan Akun Kepala Sekolah'}
        </h2>
        <p className="text-sm text-[#3E557E] mt-1">
          {isStaff
            ? 'Unggah logo resmi sekolah, ubah identitas sekolah untuk laporan PDF, dan kelola akses login Staf serta Kepala Sekolah.'
            : 'Lihat profil identitas sekolah dan perbarui nama atau password login Kepala Sekolah Anda.'}
        </p>
      </div>

      {/* School Logo & Identity Section */}
      {isStaff ? (
        <form
          onSubmit={handleSettingsSubmit}
          className="bg-white border border-[#D8E3F4] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div>
            <h3 className="font-display text-base font-bold text-[#0A1E47]">
              Identitas & Logo Resmi Sekolah
            </h3>
            <p className="text-xs text-[#5C749E] mt-0.5">
              Logo dan nama sekolah akan tampil di Halaman Login, Dashboard, Sidebar, dan Laporan PDF.
            </p>
          </div>

          {logoError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
            >
              {logoError}
            </div>
          )}

          {/* Logo Upload Block */}
          <div className="p-4 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4] flex flex-col sm:flex-row sm:items-center gap-5">
            <SchoolLogo
              logoDataUrl={form.logoDataUrl}
              schoolName={form.namaSekolah}
              size="lg"
            />

            <div className="flex-1 space-y-2.5">
              <div className="text-sm font-semibold text-[#0A1E47]">
                Logo Resmi Sekolah
              </div>
              <p className="text-xs text-[#5C749E]">
                Unggah file gambar PNG, JPG, atau WEBP (maksimal 500 KB). Tidak ada logo palsu bawaan—gunakan logo asli sekolah Anda.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleLogoFileChange}
                  className="hidden"
                  aria-label="Pilih file logo sekolah"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{form.logoDataUrl ? 'Ganti Logo Sekolah' : 'Unggah Logo Sekolah'}</span>
                </button>

                {form.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, logoDataUrl: '' }))}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#FECACA] bg-white hover:bg-[#FEF2F2] text-xs font-medium text-[#B91C1C] transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hapus Logo</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* School Details Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="settings-school-name"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Nama Sekolah
              </label>
              <input
                id="settings-school-name"
                type="text"
                value={form.namaSekolah}
                onChange={(e) =>
                  setForm((p) => ({ ...p, namaSekolah: e.target.value }))
                }
                placeholder="Contoh: SMA CENDEKIA NUSANTARA"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="settings-school-address"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Alamat Sekolah
              </label>
              <input
                id="settings-school-address"
                type="text"
                value={form.alamatSekolah}
                onChange={(e) =>
                  setForm((p) => ({ ...p, alamatSekolah: e.target.value }))
                }
                placeholder="Contoh: Jl. Pendidikan No. 10"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-headmaster"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Nama Kepala Sekolah (untuk Laporan PDF)
              </label>
              <input
                id="settings-headmaster"
                type="text"
                value={form.namaKepalaSekolah}
                onChange={(e) =>
                  setForm((p) => ({ ...p, namaKepalaSekolah: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label
                htmlFor="settings-headmaster-nip"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                NIP Kepala Sekolah
              </label>
              <input
                id="settings-headmaster-nip"
                type="text"
                value={form.nipKepalaSekolah}
                onChange={(e) =>
                  setForm((p) => ({ ...p, nipKepalaSekolah: e.target.value }))
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] font-mono text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="settings-admin-staff"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Nama Staf Administrasi / Petugas Sarpras (untuk Laporan PDF)
              </label>
              <input
                id="settings-admin-staff"
                type="text"
                value={form.namaStafAdministrasi}
                onChange={(e) =>
                  setForm((p) => ({ ...p, namaStafAdministrasi: e.target.value }))
                }
                placeholder="Contoh: Budi Permana, S.Pd."
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#D8E3F4] flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>{savingSettings ? 'Menyimpan...' : 'Simpan Pengaturan Sekolah'}</span>
            </button>
          </div>
        </form>
      ) : (
        <section className="bg-white border border-[#D8E3F4] rounded-2xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-4">
            <SchoolLogo
              logoDataUrl={schoolSettings.logoDataUrl}
              schoolName={schoolSettings.namaSekolah}
              size="md"
            />
            <div>
              <h3 className="font-display text-base font-bold text-[#0A1E47]">
                {schoolSettings.namaSekolah}
              </h3>
              <p className="text-xs text-[#5C749E]">{schoolSettings.alamatSekolah}</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#EBF2FE] text-xs">
            <div className="p-3 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4]">
              <div className="text-[#5C749E]">Kepala Sekolah</div>
              <div className="font-semibold text-[#0A1E47] mt-0.5">
                {schoolSettings.namaKepalaSekolah}
              </div>
              <div className="font-mono text-[#5C749E] mt-0.5">
                NIP. {schoolSettings.nipKepalaSekolah || '-'}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4]">
              <div className="text-[#5C749E]">Staf Administrasi Sarpras</div>
              <div className="font-semibold text-[#0A1E47] mt-0.5">
                {schoolSettings.namaStafAdministrasi}
              </div>
              <div className="text-[#5C749E] mt-0.5">
                Pengelola Data & Identitas Sekolah
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Principal Login Access Section (Staff only) */}
      {isStaff && (
        <form
          onSubmit={handlePrincipalSubmit}
          className="bg-white border border-[#D8E3F4] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                <h3 className="font-display text-base font-bold text-[#0A1E47]">
                  Akses Login Kepala Sekolah
                </h3>
              </div>
              <p className="text-xs text-[#5C749E] mt-0.5">
                Berikan atau kelola akun khusus Kepala Sekolah untuk memantau dashboard, data inventaris, dan mengunduh laporan PDF.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setShowPrincipalPass((s) => !s)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                {showPrincipalPass ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sembunyikan</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tampilkan</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F7FAFF] border border-[#D8E3F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs">
              <div className="font-semibold text-[#0A1E47]">
                Status Akun Kepala Sekolah:{' '}
                <span
                  className={
                    principalAccess?.claimed && principalEnabled
                      ? 'text-[#16A34A]'
                      : !principalEnabled
                        ? 'text-[#B91C1C]'
                        : 'text-[#2563EB]'
                  }
                >
                  {!principalAccess?.claimed
                    ? 'Belum Diaktifkan'
                    : principalEnabled
                      ? 'Aktif (Dapat Login)'
                      : 'Dinonaktifkan'}
                </span>
              </div>
              <div className="text-[#5C749E] mt-0.5">
                Kode Akses saat login Kepala Sekolah menggunakan Kode Akses Sekolah yang sama.
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#0A1E47] shrink-0">
              <input
                type="checkbox"
                checked={principalEnabled}
                onChange={(e) => setPrincipalEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#0F2D6B] rounded"
              />
              <span>Izinkan Akses Kepala Sekolah</span>
            </label>
          </div>

          {principalError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
            >
              {principalError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="principal-nama"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Nama Kepala Sekolah
              </label>
              <input
                id="principal-nama"
                type="text"
                value={principalNama}
                onChange={(e) => setPrincipalNama(e.target.value)}
                placeholder="Contoh: Dr. Hendra Wijaya, M.Pd."
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required
              />
            </div>

            <div>
              <label
                htmlFor="principal-password"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                {principalAccess?.claimed
                  ? 'Password Baru Kepala Sekolah (Kosongkan jika tetap)'
                  : 'Password Awal Kepala Sekolah'}
              </label>
              <input
                id="principal-password"
                type={showPrincipalPass ? 'text' : 'password'}
                value={principalPassword}
                onChange={(e) => setPrincipalPassword(e.target.value)}
                placeholder="Minimal 4 karakter"
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required={!principalAccess?.claimed}
              />
            </div>

            <div>
              <label
                htmlFor="principal-staff-confirm"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Password Staf Saat Ini (Untuk Konfirmasi)
              </label>
              <input
                id="principal-staff-confirm"
                type={showPrincipalPass ? 'text' : 'password'}
                value={staffConfirmPassword}
                onChange={(e) => setStaffConfirmPassword(e.target.value)}
                placeholder="Masukkan password Staf saat ini..."
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
                required
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#D8E3F4] flex justify-end">
            <button
              type="submit"
              disabled={savingPrincipal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>
                {savingPrincipal
                  ? 'Menyimpan...'
                  : principalAccess?.claimed
                    ? 'Simpan Akses Kepala Sekolah'
                    : 'Aktifkan Akun Kepala Sekolah'}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Own Credentials Update Section */}
      <form
        onSubmit={handleCredsSubmit}
        className="bg-white border border-[#D8E3F4] rounded-2xl p-6 sm:p-8 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
              <h3 className="font-display text-base font-bold text-[#0A1E47]">
                {isStaff
                  ? 'Kredensial Login Staf Administrasi'
                  : 'Kredensial Login Kepala Sekolah'}
              </h3>
            </div>
            <p className="text-xs text-[#5C749E] mt-0.5">
              {isStaff
                ? 'Perbarui nama petugas, password, atau kode akses yang digunakan pada halaman login.'
                : 'Perbarui nama lengkap atau password akun Kepala Sekolah Anda.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] self-start sm:self-auto"
          >
            {showPasswords ? (
              <>
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sembunyikan Password</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tampilkan Password</span>
              </>
            )}
          </button>
        </div>

        {credError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
          >
            {credError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="cred-current-pass"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Password Saat Ini (Wajib untuk Konfirmasi)
            </label>
            <input
              id="cred-current-pass"
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan password saat ini..."
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              required
            />
          </div>

          <div>
            <label
              htmlFor="cred-new-nama"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Nama Lengkap
            </label>
            <input
              id="cred-new-nama"
              type="text"
              value={newNamaLengkap}
              onChange={(e) => setNewNamaLengkap(e.target.value)}
              placeholder="Minimal 2 karakter"
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label
              htmlFor="cred-new-pass"
              className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
            >
              Password Baru (Kosongkan jika tetap)
            </label>
            <input
              id="cred-new-pass"
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 4 karakter"
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
            />
          </div>

          {isStaff && (
            <div>
              <label
                htmlFor="cred-new-code"
                className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
              >
                Kode Akses Baru {envAccessCodeConfigured ? '(Dikelola oleh Server)' : '(Kosongkan jika tetap)'}
              </label>
              <input
                id="cred-new-code"
                type={showPasswords ? 'text' : 'password'}
                value={newKodeAkses}
                onChange={(e) => setNewKodeAkses(e.target.value)}
                disabled={envAccessCodeConfigured}
                placeholder={
                  envAccessCodeConfigured
                    ? 'Menggunakan konfigurasi server'
                    : 'Minimal 4 karakter'
                }
                className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] disabled:opacity-60 text-sm text-[#0A1E47] focus:outline-none focus:bg-white focus:border-[#2563EB]"
              />
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#D8E3F4] flex justify-end">
          <button
            type="submit"
            disabled={savingCreds}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>{savingCreds ? 'Memperbarui...' : 'Perbarui Kredensial'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
