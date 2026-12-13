import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  UserCog,
} from 'lucide-react';
import { AuthStatusResponse, AuthUser, UserRole } from '../types/inventory';
import {
  bootstrapAccount,
  loginAccount,
  resetPasswordWithAccessCode,
} from '../utils/api';
import { SchoolLogo } from './SchoolLogo';

interface LoginPageProps {
  authStatus: AuthStatusResponse;
  onAuthenticated: (token: string, user: AuthUser) => void;
}

export function LoginPage({ authStatus, onAuthenticated }: LoginPageProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('staf');
  const [namaLengkap, setNamaLengkap] = useState(
    authStatus.schoolProfile.namaStafAdministrasi || ''
  );
  const [password, setPassword] = useState('');
  const [kodeAkses, setKodeAkses] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isPrincipal = selectedRole === 'kepala_sekolah';
  const isRoleUnclaimed = isPrincipal
    ? !authStatus.principalClaimed
    : !authStatus.claimed;
  const principalDisabled = isPrincipal && !authStatus.principalEnabled;
  const accessCodeAlreadySet =
    authStatus.envAccessCodeConfigured || authStatus.schoolAccessCodeConfigured;

  const handleRoleSwitch = (nextRole: UserRole) => {
    setSelectedRole(nextRole);
    setResetMode(false);
    setError(null);
    setSuccessMsg(null);
    setPassword('');
    const staffDefault = authStatus.schoolProfile.namaStafAdministrasi || '';
    const principalDefault = authStatus.schoolProfile.namaKepalaSekolah || '';
    if (nextRole === 'kepala_sekolah') {
      if (!namaLengkap.trim() || namaLengkap.trim() === staffDefault) {
        setNamaLengkap(principalDefault);
      }
    } else if (!namaLengkap.trim() || namaLengkap.trim() === principalDefault) {
      setNamaLengkap(staffDefault);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (principalDisabled) {
      setError('Akses login Kepala Sekolah sedang dinonaktifkan oleh Staf Administrasi.');
      return;
    }

    if (resetMode && !isRoleUnclaimed) {
      if (!kodeAkses.trim() || !password) {
        setError('Kode Akses dan Password Baru wajib diisi.');
        return;
      }
      setLoading(true);
      try {
        const res = await resetPasswordWithAccessCode({
          role: selectedRole,
          kodeAkses: kodeAkses.trim(),
          newPassword: password,
        });
        setSuccessMsg(res.message);
        setPassword('');
        setResetMode(false);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal mengatur ulang password. Periksa kembali Kode Akses Anda.'
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!namaLengkap.trim() || !password || !kodeAkses.trim()) {
      setError('Semua kolom (Nama Lengkap, Password, dan Kode Akses) wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        role: selectedRole,
        namaLengkap: namaLengkap.trim(),
        password,
        kodeAkses: kodeAkses.trim(),
      };
      const result = isRoleUnclaimed
        ? await bootstrapAccount(payload)
        : await loginAccount(payload);
      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal masuk. Periksa kembali data login Anda.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F6FC] text-[#0A1E47] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-5xl bg-white border border-[#D8E3F4] rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Identity & Welcome Panel (Crisp Royal Blue & White) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0B2354] via-[#12367E] to-[#1D4ED8] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <SchoolLogo
              logoDataUrl={authStatus.schoolProfile.logoDataUrl}
              schoolName={authStatus.schoolProfile.namaSekolah}
              size="lg"
            />
            <div className="mt-4 font-display text-sm sm:text-base font-bold tracking-[0.06em] uppercase text-[#BFDBFE]">
              {authStatus.schoolProfile.namaSekolah}
            </div>

            <div className="w-12 h-0.5 bg-[#60A5FA]/70 rounded-full my-4" />

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              INVENTARISKU
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] font-medium text-[#E0ECFF] leading-relaxed max-w-xs">
              Sistem Informasi Pengelolaan Data Inventaris Sekolah
            </p>
          </div>

          <div className="space-y-3.5 pt-6 border-t border-white/20">
            <div className="flex items-start gap-3 text-xs text-[#DBEAFE] leading-relaxed">
              <ShieldCheck
                className="w-4 h-4 text-[#93C5FD] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Akses tersedia bagi <strong>Staf Administrasi Sarpras</strong> untuk pengelolaan data dan <strong>Kepala Sekolah</strong> untuk pemantauan serta laporan resmi.
              </span>
            </div>
            <div className="text-xs font-semibold tracking-wide text-white/90">
              Selamat Datang di Sistem Inventaris Sekolah
            </div>
          </div>
        </div>

        {/* Right Login Form Panel (Pure Crisp White) */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center bg-white">
          <div className="w-full max-w-md mx-auto">
            {/* Role Selector */}
            <div
              className="grid grid-cols-2 gap-1.5 p-1.5 rounded-xl bg-[#EBF2FE] border border-[#D8E3F4] mb-6"
              role="tablist"
              aria-label="Pilih Peran Akses Login"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedRole === 'staf'}
                onClick={() => handleRoleSwitch('staf')}
                className={`h-10 px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                  selectedRole === 'staf'
                    ? 'bg-[#0F2D6B] text-white shadow-xs'
                    : 'text-[#3E557E] hover:text-[#0F2D6B]'
                }`}
              >
                <UserCog className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Staf Administrasi</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={selectedRole === 'kepala_sekolah'}
                onClick={() => handleRoleSwitch('kepala_sekolah')}
                className={`h-10 px-3 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
                  selectedRole === 'kepala_sekolah'
                    ? 'bg-[#0F2D6B] text-white shadow-xs'
                    : 'text-[#3E557E] hover:text-[#0F2D6B]'
                }`}
              >
                <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kepala Sekolah</span>
              </button>
            </div>

            <div className="mb-5">
              <h2 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#0A1E47]">
                {isRoleUnclaimed
                  ? isPrincipal
                    ? 'Aktivasi Akun Kepala Sekolah'
                    : 'Aktivasi Akun Staf Awal'
                  : resetMode
                    ? isPrincipal
                      ? 'Reset Password Kepala Sekolah'
                      : 'Atur Ulang Password'
                    : isPrincipal
                      ? 'Login Kepala Sekolah'
                      : 'Masuk ke Sistem'}
              </h2>
              <p className="text-sm text-[#5C749E] mt-1">
                {isRoleUnclaimed
                  ? isPrincipal
                    ? accessCodeAlreadySet
                      ? 'Aktifkan akses pemantauan & laporan resmi untuk Kepala Sekolah menggunakan Kode Akses Sekolah yang sudah aktif.'
                      : 'Buat Password dan Kode Akses Sekolah baru (min. 4 karakter) untuk mengaktifkan akun Kepala Sekolah.'
                    : 'Buat Nama Lengkap, Password, dan Kode Akses petugas untuk mengaktifkan sistem pertama kali.'
                  : resetMode
                    ? 'Masukkan Kode Akses sekolah Anda untuk membuat password baru.'
                    : isPrincipal
                      ? 'Masuk dengan akun Kepala Sekolah untuk memantau ringkasan aset dan mengunduh laporan PDF.'
                      : 'Masukkan nama lengkap, password, dan kode akses petugas sarana prasarana.'}
              </p>
            </div>

            {principalDisabled && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
              >
                Akses login Kepala Sekolah saat ini sedang dinonaktifkan oleh Staf Administrasi.
              </div>
            )}

            {isRoleUnclaimed && !principalDisabled && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#EBF2FE] border border-[#BFDBFE] text-xs font-medium text-[#0F2D6B] leading-relaxed">
                {accessCodeAlreadySet
                  ? authStatus.envAccessCodeConfigured
                    ? 'Kode Akses Sekolah telah dikonfigurasi di server. Gunakan Kode Akses tersebut untuk aktivasi.'
                    : 'Kode Akses Sekolah sudah aktif. Masukkan Kode Akses Sekolah yang sama dengan akun sebelumnya untuk aktivasi.'
                  : 'Belum ada password atau kode akses bawaan. Silakan buat Password dan Kode Akses Sekolah pilihan Anda sendiri (minimal 4 karakter), lalu klik AKTIFKAN & LOGIN.'}
              </div>
            )}

            {successMsg && (
              <div
                role="status"
                className="mb-4 p-3.5 rounded-xl bg-[#ECFDF5] border border-[#BBF7D0] text-xs font-medium text-[#15803D]"
              >
                {successMsg}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#B91C1C]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nama Lengkap */}
              {!resetMode && (
                <div>
                  <label
                    htmlFor="login-nama"
                    className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
                  >
                    {isPrincipal ? 'Nama Lengkap Kepala Sekolah' : 'Nama Lengkap Petugas'}
                  </label>
                  <div className="relative">
                    <UserCheck
                      className="w-4 h-4 text-[#5C749E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="login-nama"
                      type="text"
                      value={namaLengkap}
                      onChange={(e) => setNamaLengkap(e.target.value)}
                      placeholder={
                        isPrincipal
                          ? 'Contoh: Dr. Hendra Wijaya, M.Pd.'
                          : 'Contoh: Budi Permana, S.Pd.'
                      }
                      autoComplete="name"
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] placeholder:text-[#8CA1C4] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#1E3A6E]"
                  >
                    {resetMode ? 'Password Baru' : 'Password'}
                  </label>
                  {!isRoleUnclaimed && !resetMode && !principalDisabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setSuccessMsg(null);
                        setPassword('');
                        setResetMode(true);
                      }}
                      className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] transition-colors"
                    >
                      Lupa Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    className="w-4 h-4 text-[#5C749E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      isRoleUnclaimed
                        ? 'Buat password baru (min. 4 karakter)'
                        : resetMode
                          ? 'Masukkan password baru (min. 4 karakter)'
                          : 'Masukkan password Anda'
                    }
                    autoComplete={isRoleUnclaimed || resetMode ? 'new-password' : 'current-password'}
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] placeholder:text-[#8CA1C4] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5C749E] hover:text-[#0F2D6B] hover:bg-[#EBF2FE] transition-colors"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {isRoleUnclaimed && (
                  <p className="mt-1 text-[11px] text-[#5C749E]">
                    Bebas buat password sendiri (minimal 4 karakter).
                  </p>
                )}
              </div>

              {/* Kode Akses */}
              <div>
                <label
                  htmlFor="login-kode-akses"
                  className="block text-xs font-semibold text-[#1E3A6E] mb-1.5"
                >
                  Kode Akses Sekolah
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#5C749E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="login-kode-akses"
                    type={showAccessCode ? 'text' : 'password'}
                    value={kodeAkses}
                    onChange={(e) => setKodeAkses(e.target.value)}
                    placeholder={
                      isRoleUnclaimed && !accessCodeAlreadySet
                        ? 'Buat kode akses baru (min. 4 karakter)'
                        : 'Masukkan kode akses sekolah'
                    }
                    autoComplete="off"
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-[#C5D5EC] bg-[#F7FAFF] text-sm text-[#0A1E47] placeholder:text-[#8CA1C4] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAccessCode((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5C749E] hover:text-[#0F2D6B] hover:bg-[#EBF2FE] transition-colors"
                    aria-label={showAccessCode ? 'Sembunyikan kode akses' : 'Tampilkan kode akses'}
                  >
                    {showAccessCode ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {isRoleUnclaimed && (
                  <p className="mt-1 text-[11px] text-[#5C749E]">
                    {accessCodeAlreadySet
                      ? 'Gunakan Kode Akses Sekolah yang telah dibuat saat aktivasi akun pertama.'
                      : 'Buat kode akses pilihan Anda sendiri (min. 4 karakter), simpan untuk login & reset password.'}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || principalDisabled}
                className="w-full h-11 mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2D6B] hover:bg-[#1D4ED8] disabled:opacity-60 text-white font-display text-sm font-bold tracking-wider transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#2563EB]"
              >
                {resetMode ? (
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {loading
                    ? 'Memverifikasi...'
                    : resetMode
                      ? 'SIMPAN PASSWORD BARU'
                      : isRoleUnclaimed
                        ? 'AKTIFKAN & LOGIN'
                        : 'LOGIN'}
                </span>
              </button>

              {resetMode && !isRoleUnclaimed && (
                <button
                  type="button"
                  onClick={() => {
                    setResetMode(false);
                    setError(null);
                    setPassword('');
                  }}
                  className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5D5EC] bg-white hover:bg-[#EBF2FE] text-xs font-semibold text-[#1E3A6E] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kembali ke Halaman Login</span>
                </button>
              )}
            </form>

            <p className="mt-6 text-center text-xs font-medium text-[#5C749E]">
              Selamat Datang di Sistem Inventaris Sekolah
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
