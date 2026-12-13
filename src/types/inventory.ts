export type KategoriBarang =
  | 'Meja'
  | 'Kursi'
  | 'Komputer'
  | 'Printer'
  | 'Proyektor'
  | 'Lemari'
  | 'Perlengkapan Lainnya';

export type KondisiBarang = 'Baik' | 'Rusak Ringan' | 'Rusak Berat';

export type AppView =
  | 'dashboard'
  | 'inventaris'
  | 'tambah'
  | 'kategori'
  | 'laporan'
  | 'pengaturan';

export interface InventoryItem {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  kategori: KategoriBarang;
  jumlah: number;
  kondisi: KondisiBarang;
  lokasi: string;
  tanggalPendataan: string; // YYYY-MM-DD
}

export interface SchoolSettings {
  namaSekolah: string;
  alamatSekolah: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  namaStafAdministrasi: string;
  logoDataUrl: string;
}

export type UserRole = 'staf' | 'kepala_sekolah';

export interface AuthUser {
  namaLengkap: string;
  role: UserRole;
}

export interface PrincipalAccessInfo {
  claimed: boolean;
  enabled: boolean;
  namaLengkap: string;
}

export interface AuthStatusResponse {
  claimed: boolean;
  principalClaimed: boolean;
  principalEnabled: boolean;
  envAccessCodeConfigured: boolean;
  schoolAccessCodeConfigured: boolean;
  schoolProfile: {
    namaSekolah: string;
    namaKepalaSekolah: string;
    namaStafAdministrasi: string;
    logoDataUrl: string;
  };
}

export const KATEGORI_LIST: KategoriBarang[] = [
  'Meja',
  'Kursi',
  'Komputer',
  'Printer',
  'Proyektor',
  'Lemari',
  'Perlengkapan Lainnya',
];

export const KONDISI_LIST: KondisiBarang[] = [
  'Baik',
  'Rusak Ringan',
  'Rusak Berat',
];

export const KATEGORI_PREFIX: Record<KategoriBarang, string> = {
  Meja: 'MJ',
  Kursi: 'KR',
  Komputer: 'KM',
  Printer: 'PR',
  Proyektor: 'PY',
  Lemari: 'LM',
  'Perlengkapan Lainnya': 'PL',
};

export const LOKASI_SARAN: string[] = [
  'Ruang Kelas 7A',
  'Ruang Kelas 7B',
  'Ruang Kelas 8A',
  'Ruang Kelas 9A',
  'Lab Komputer 1',
  'Lab IPA',
  'Ruang Guru',
  'Ruang Tata Usaha',
  'Perpustakaan',
  'Aula Serbaguna',
  'Gudang Sarpras',
];

export interface InventorySummary {
  totalUnit: number;
  totalEntri: number;
  baikUnit: number;
  rusakRinganUnit: number;
  rusakBeratUnit: number;
  baikPersen: number;
  rusakRinganPersen: number;
  rusakBeratPersen: number;
}

export function calculateInventorySummary(items: InventoryItem[]): InventorySummary {
  let totalUnit = 0;
  let baikUnit = 0;
  let rusakRinganUnit = 0;
  let rusakBeratUnit = 0;

  for (const item of items) {
    const qty = Number.isFinite(item.jumlah) && item.jumlah > 0 ? item.jumlah : 0;
    totalUnit += qty;
    if (item.kondisi === 'Baik') {
      baikUnit += qty;
    } else if (item.kondisi === 'Rusak Ringan') {
      rusakRinganUnit += qty;
    } else if (item.kondisi === 'Rusak Berat') {
      rusakBeratUnit += qty;
    }
  }

  const denom = totalUnit > 0 ? totalUnit : 1;
  return {
    totalUnit,
    totalEntri: items.length,
    baikUnit,
    rusakRinganUnit,
    rusakBeratUnit,
    baikPersen: totalUnit > 0 ? Math.round((baikUnit / denom) * 100) : 0,
    rusakRinganPersen: totalUnit > 0 ? Math.round((rusakRinganUnit / denom) * 100) : 0,
    rusakBeratPersen: totalUnit > 0 ? Math.round((rusakBeratUnit / denom) * 100) : 0,
  };
}

export function formatTanggalIndo(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const bulan = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des',
  ];
  if (month < 1 || month > 12 || !year || !day) return isoDate;
  return `${String(day).padStart(2, '0')} ${bulan[month - 1]} ${year}`;
}

export function suggestNextKodeBarang(
  kategori: KategoriBarang,
  existingItems: InventoryItem[]
): string {
  const prefix = `INV-${KATEGORI_PREFIX[kategori]}-`;
  let maxNum = 0;
  for (const item of existingItems) {
    if (item.kodeBarang.toUpperCase().startsWith(prefix)) {
      const suffix = item.kodeBarang.slice(prefix.length);
      const parsed = parseInt(suffix, 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}
