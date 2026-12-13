import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const KATEGORI_ALLOWLIST = [
  'Meja',
  'Kursi',
  'Komputer',
  'Printer',
  'Proyektor',
  'Lemari',
  'Perlengkapan Lainnya',
] as const;

const KONDISI_ALLOWLIST = ['Baik', 'Rusak Ringan', 'Rusak Berat'] as const;

interface InventoryRecord {
  id: string;
  kodeBarang: string;
  namaBarang: string;
  kategori: (typeof KATEGORI_ALLOWLIST)[number];
  jumlah: number;
  kondisi: (typeof KONDISI_ALLOWLIST)[number];
  lokasi: string;
  tanggalPendataan: string;
}

interface SchoolSettings {
  namaSekolah: string;
  alamatSekolah: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  namaStafAdministrasi: string;
  logoDataUrl: string;
}

type UserRole = 'staf' | 'kepala_sekolah';

interface AuthStore {
  claimed: boolean;
  namaLengkap: string;
  passwordHash: string;
  accessCodeHash: string;
}

interface PrincipalAuthStore {
  claimed: boolean;
  enabled: boolean;
  namaLengkap: string;
  passwordHash: string;
}

interface DatabaseSchema {
  auth: AuthStore;
  principalAuth: PrincipalAuthStore;
  settings: SchoolSettings;
  inventory: InventoryRecord[];
}

const SAMPLE_INVENTORY: InventoryRecord[] = [
  {
    id: 'demo-1',
    kodeBarang: 'INV-MJ-001',
    namaBarang: 'Meja Siswa Kayu Jati',
    kategori: 'Meja',
    jumlah: 36,
    kondisi: 'Baik',
    lokasi: 'Ruang Kelas 7A',
    tanggalPendataan: '2026-12-11',
  },
  {
    id: 'demo-2',
    kodeBarang: 'INV-KR-001',
    namaBarang: 'Kursi Siswa Rangka Besi',
    kategori: 'Kursi',
    jumlah: 36,
    kondisi: 'Baik',
    lokasi: 'Ruang Kelas 7A',
    tanggalPendataan: '2026-12-11',
  },
  {
    id: 'demo-3',
    kodeBarang: 'INV-KM-001',
    namaBarang: 'Komputer Desktop All-in-One i5',
    kategori: 'Komputer',
    jumlah: 24,
    kondisi: 'Baik',
    lokasi: 'Lab Komputer 1',
    tanggalPendataan: '2026-12-09',
  },
  {
    id: 'demo-4',
    kodeBarang: 'INV-PY-001',
    namaBarang: 'Proyektor LCD Ruang Belajar',
    kategori: 'Proyektor',
    jumlah: 6,
    kondisi: 'Baik',
    lokasi: 'Ruang Kelas 8A',
    tanggalPendataan: '2026-12-08',
  },
  {
    id: 'demo-5',
    kodeBarang: 'INV-PR-001',
    namaBarang: 'Printer Inkjet EcoTank',
    kategori: 'Printer',
    jumlah: 3,
    kondisi: 'Baik',
    lokasi: 'Ruang Tata Usaha',
    tanggalPendataan: '2026-12-07',
  },
  {
    id: 'demo-6',
    kodeBarang: 'INV-LM-001',
    namaBarang: 'Lemari Arsip Besi 2 Pintu',
    kategori: 'Lemari',
    jumlah: 5,
    kondisi: 'Baik',
    lokasi: 'Ruang Tata Usaha',
    tanggalPendataan: '2026-12-05',
  },
  {
    id: 'demo-7',
    kodeBarang: 'INV-MJ-002',
    namaBarang: 'Meja Guru Biro Sedang',
    kategori: 'Meja',
    jumlah: 14,
    kondisi: 'Baik',
    lokasi: 'Ruang Guru',
    tanggalPendataan: '2026-12-03',
  },
  {
    id: 'demo-8',
    kodeBarang: 'INV-KR-002',
    namaBarang: 'Kursi Lipat Aula Stainless',
    kategori: 'Kursi',
    jumlah: 18,
    kondisi: 'Rusak Ringan',
    lokasi: 'Aula Serbaguna',
    tanggalPendataan: '2026-12-01',
  },
  {
    id: 'demo-9',
    kodeBarang: 'INV-KM-002',
    namaBarang: 'PC Desktop Praktikum Generasi Lama',
    kategori: 'Komputer',
    jumlah: 4,
    kondisi: 'Rusak Ringan',
    lokasi: 'Lab Komputer 1',
    tanggalPendataan: '2026-11-28',
  },
  {
    id: 'demo-10',
    kodeBarang: 'INV-PY-002',
    namaBarang: 'Proyektor Portable Ruang Bahasa',
    kategori: 'Proyektor',
    jumlah: 2,
    kondisi: 'Rusak Berat',
    lokasi: 'Gudang Sarpras',
    tanggalPendataan: '2026-11-25',
  },
  {
    id: 'demo-11',
    kodeBarang: 'INV-LM-002',
    namaBarang: 'Lemari Buku Perpustakaan',
    kategori: 'Lemari',
    jumlah: 8,
    kondisi: 'Baik',
    lokasi: 'Perpustakaan',
    tanggalPendataan: '2026-11-18',
  },
  {
    id: 'demo-12',
    kodeBarang: 'INV-PL-001',
    namaBarang: 'Papan Tulis Whiteboard Magnetik',
    kategori: 'Perlengkapan Lainnya',
    jumlah: 12,
    kondisi: 'Baik',
    lokasi: 'Ruang Kelas 7B',
    tanggalPendataan: '2026-11-15',
  },
];

const DEFAULT_DB: DatabaseSchema = {
  auth: {
    claimed: false,
    namaLengkap: '',
    passwordHash: '',
    accessCodeHash: '',
  },
  principalAuth: {
    claimed: false,
    enabled: true,
    namaLengkap: 'Dr. Hendra Wijaya, M.Pd.',
    passwordHash: '',
  },
  settings: {
    namaSekolah: 'SMA CENDEKIA NUSANTARA',
    alamatSekolah: 'Jl. Pendidikan Contoh No. 10, Kota Nusantara',
    namaKepalaSekolah: 'Dr. Hendra Wijaya, M.Pd.',
    nipKepalaSekolah: '19750101 200003 1 001',
    namaStafAdministrasi: 'Budi Permana, S.Pd.',
    logoDataUrl: '',
  },
  inventory: SAMPLE_INVENTORY,
};

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.resolve(DATA_DIR, 'inventarisku-db.json');

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return structuredClone(DEFAULT_DB);
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const mergedSettings = { ...DEFAULT_DB.settings, ...(parsed.settings ?? {}) };
    if (mergedSettings.namaSekolah === 'Sekolah Contoh Nusantara') {
      mergedSettings.namaSekolah = 'SMA CENDEKIA NUSANTARA';
    }
    if (mergedSettings.namaKepalaSekolah === 'Kepala Sekolah (Contoh)') {
      mergedSettings.namaKepalaSekolah = 'Dr. Hendra Wijaya, M.Pd.';
    }
    if (!mergedSettings.namaStafAdministrasi) {
      mergedSettings.namaStafAdministrasi = 'Budi Permana, S.Pd.';
    }
    return {
      auth: { ...DEFAULT_DB.auth, ...(parsed.auth ?? {}) },
      principalAuth: {
        ...DEFAULT_DB.principalAuth,
        ...(parsed.principalAuth ?? {}),
      },
      settings: mergedSettings,
      inventory: Array.isArray(parsed.inventory)
        ? parsed.inventory
        : structuredClone(SAMPLE_INVENTORY),
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function writeDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function hashSecret(secret: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(secret, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifySecretHash(secret: string, stored: string): boolean {
  if (!stored || !stored.includes(':')) return false;
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(secret, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function safeCompareEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifySchoolAccessCode(cleanCode: string, db: DatabaseSchema): boolean {
  const envAccessCode = process.env.INVENTARISKU_ACCESS_CODE?.trim() || '';
  if (envAccessCode) {
    return safeCompareEqual(cleanCode, envAccessCode);
  }
  if (!db.auth.accessCodeHash) return false;
  return verifySecretHash(cleanCode, db.auth.accessCodeHash);
}

interface TokenPayload {
  sub: string;
  namaLengkap: string;
  role: UserRole;
  jti: string;
  exp: number;
}

const revokedJti = new Set<string>();

function signToken(namaLengkap: string, role: UserRole): string {
  const payload: TokenPayload = {
    sub: role,
    namaLengkap,
    role,
    jti: crypto.randomUUID(),
    exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString(
    'base64url'
  );
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf-8')
    ) as TokenPayload;
    if (!payload.sub || !payload.jti || !payload.exp) return null;
    if (payload.role !== 'staf' && payload.role !== 'kepala_sekolah') return null;
    if (Date.now() > payload.exp) return null;
    if (revokedJti.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Sesi tidak valid. Silakan login terlebih dahulu.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Sesi berakhir atau tidak valid. Silakan login ulang.' });
    return;
  }
  req.user = payload;
  next();
}

function requireRole(role: UserRole) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || req.user.role !== role) {
      res.status(403).json({
        error: 'Akses ditolak. Perubahan data hanya dapat dilakukan oleh Staf Administrasi Sarpras.',
      });
      return;
    }
    next();
  };
}

function isValidLogoDataUrl(val: string): boolean {
  if (val === '') return true;
  if (val.length > 800_000) return false;
  return /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(val);
}

function validateInventoryPayload(body: unknown): {
  valid: boolean;
  error?: string;
  data?: Omit<InventoryRecord, 'id'>;
} {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Format data tidak valid.' };
  }
  const b = body as Record<string, unknown>;
  const kodeBarang = typeof b.kodeBarang === 'string' ? b.kodeBarang.trim().toUpperCase() : '';
  const namaBarang = typeof b.namaBarang === 'string' ? b.namaBarang.trim() : '';
  const kategori = typeof b.kategori === 'string' ? b.kategori.trim() : '';
  const jumlah = typeof b.jumlah === 'number' ? Math.floor(b.jumlah) : Number(b.jumlah);
  const kondisi = typeof b.kondisi === 'string' ? b.kondisi.trim() : '';
  const lokasi = typeof b.lokasi === 'string' ? b.lokasi.trim() : '';
  const tanggalPendataan =
    typeof b.tanggalPendataan === 'string' ? b.tanggalPendataan.trim() : '';

  if (!kodeBarang || kodeBarang.length > 40) {
    return { valid: false, error: 'Kode barang wajib diisi (maksimal 40 karakter).' };
  }
  if (!namaBarang || namaBarang.length > 150) {
    return { valid: false, error: 'Nama barang wajib diisi (maksimal 150 karakter).' };
  }
  if (!KATEGORI_ALLOWLIST.includes(kategori as (typeof KATEGORI_ALLOWLIST)[number])) {
    return { valid: false, error: 'Kategori barang tidak valid.' };
  }
  if (!Number.isInteger(jumlah) || jumlah < 1 || jumlah > 1_000_000) {
    return { valid: false, error: 'Jumlah barang harus bilangan bulat minimal 1.' };
  }
  if (!KONDISI_ALLOWLIST.includes(kondisi as (typeof KONDISI_ALLOWLIST)[number])) {
    return { valid: false, error: 'Kondisi barang tidak valid.' };
  }
  if (!lokasi || lokasi.length > 120) {
    return { valid: false, error: 'Lokasi barang wajib diisi (maksimal 120 karakter).' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggalPendataan)) {
    return { valid: false, error: 'Format tanggal pendataan tidak valid.' };
  }

  return {
    valid: true,
    data: {
      kodeBarang,
      namaBarang,
      kategori: kategori as InventoryRecord['kategori'],
      jumlah,
      kondisi: kondisi as InventoryRecord['kondisi'],
      lokasi,
      tanggalPendataan,
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Ensure DB exists on startup
  ensureDb();

  // Public auth status & school branding (no sensitive fields)
  app.get('/api/auth/status', (_req: Request, res: Response) => {
    const db = ensureDb();
    const envAccessCodeConfigured = Boolean(
      process.env.INVENTARISKU_ACCESS_CODE &&
        process.env.INVENTARISKU_ACCESS_CODE.trim().length > 0
    );
    res.json({
      claimed: db.auth.claimed,
      principalClaimed: db.principalAuth.claimed,
      principalEnabled: db.principalAuth.enabled,
      envAccessCodeConfigured,
      schoolAccessCodeConfigured: Boolean(db.auth.accessCodeHash),
      schoolProfile: {
        namaSekolah: db.settings.namaSekolah,
        namaKepalaSekolah: db.settings.namaKepalaSekolah,
        namaStafAdministrasi: db.settings.namaStafAdministrasi,
        logoDataUrl: db.settings.logoDataUrl,
      },
    });
  });

  // First-run atomic bootstrap setup for Staf or Kepala Sekolah
  app.post('/api/auth/bootstrap', (req: Request, res: Response) => {
    const db = ensureDb();
    const { role: rawRole, namaLengkap, password, kodeAkses } = (req.body ??
      {}) as Record<string, unknown>;

    const role: UserRole =
      rawRole === 'kepala_sekolah' ? 'kepala_sekolah' : 'staf';

    const cleanNama = typeof namaLengkap === 'string' ? namaLengkap.trim() : '';
    const cleanPass = typeof password === 'string' ? password : '';
    const cleanCode = typeof kodeAkses === 'string' ? kodeAkses.trim() : '';

    if (cleanNama.length < 2 || cleanNama.length > 80) {
      res.status(400).json({ error: 'Nama lengkap minimal 2 karakter.' });
      return;
    }
    if (cleanPass.length < 4 || cleanPass.length > 100) {
      res.status(400).json({ error: 'Password minimal 4 karakter.' });
      return;
    }

    const envAccessCode = process.env.INVENTARISKU_ACCESS_CODE?.trim() || '';

    if (role === 'kepala_sekolah') {
      if (db.principalAuth.claimed) {
        res.status(409).json({
          error: 'Akun Kepala Sekolah sudah terdaftar. Silakan gunakan formulir LOGIN.',
        });
        return;
      }
      if (!db.principalAuth.enabled) {
        res.status(403).json({
          error: 'Akses login Kepala Sekolah sedang dinonaktifkan oleh Staf Administrasi.',
        });
        return;
      }

      if (envAccessCode) {
        if (!safeCompareEqual(cleanCode, envAccessCode)) {
          res.status(401).json({ error: 'Kode akses tidak sesuai dengan konfigurasi server.' });
          return;
        }
      } else if (db.auth.accessCodeHash) {
        if (!verifySecretHash(cleanCode, db.auth.accessCodeHash)) {
          res.status(401).json({
            error: 'Kode akses harus sesuai dengan Kode Akses Sekolah yang telah dibuat.',
          });
          return;
        }
      } else {
        if (cleanCode.length < 4 || cleanCode.length > 50) {
          res.status(400).json({ error: 'Kode akses minimal 4 karakter.' });
          return;
        }
        db.auth.accessCodeHash = hashSecret(cleanCode);
      }

      db.principalAuth = {
        claimed: true,
        enabled: true,
        namaLengkap: cleanNama,
        passwordHash: hashSecret(cleanPass),
      };
      writeDb(db);

      const token = signToken(cleanNama, 'kepala_sekolah');
      res.status(201).json({
        token,
        user: {
          namaLengkap: cleanNama,
          role: 'kepala_sekolah',
        },
      });
      return;
    }

    // Staf bootstrap
    if (db.auth.claimed) {
      res.status(409).json({
        error: 'Akun Staf Administrasi sudah terdaftar. Silakan gunakan formulir LOGIN.',
      });
      return;
    }

    if (envAccessCode) {
      if (!safeCompareEqual(cleanCode, envAccessCode)) {
        res.status(401).json({ error: 'Kode akses tidak sesuai dengan konfigurasi server.' });
        return;
      }
    } else if (db.auth.accessCodeHash) {
      if (!verifySecretHash(cleanCode, db.auth.accessCodeHash)) {
        res.status(401).json({
          error: 'Kode akses harus sesuai dengan Kode Akses Sekolah yang sudah aktif.',
        });
        return;
      }
    } else if (cleanCode.length < 4 || cleanCode.length > 50) {
      res.status(400).json({ error: 'Kode akses minimal 4 karakter.' });
      return;
    }

    db.auth = {
      claimed: true,
      namaLengkap: cleanNama,
      passwordHash: hashSecret(cleanPass),
      accessCodeHash: db.auth.accessCodeHash || hashSecret(envAccessCode || cleanCode),
    };
    writeDb(db);

    const token = signToken(cleanNama, 'staf');
    res.status(201).json({
      token,
      user: {
        namaLengkap: cleanNama,
        role: 'staf',
      },
    });
  });

  // Standard login (Staf or Kepala Sekolah)
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const db = ensureDb();
    const { role: rawRole, namaLengkap, password, kodeAkses } = (req.body ??
      {}) as Record<string, unknown>;

    const role: UserRole =
      rawRole === 'kepala_sekolah' ? 'kepala_sekolah' : 'staf';

    const cleanNama = typeof namaLengkap === 'string' ? namaLengkap.trim() : '';
    const cleanPass = typeof password === 'string' ? password : '';
    const cleanCode = typeof kodeAkses === 'string' ? kodeAkses.trim() : '';

    if (!cleanNama || !cleanPass || !cleanCode) {
      res.status(400).json({
        error: 'Nama lengkap, password, dan kode akses wajib diisi.',
      });
      return;
    }

    if (role === 'kepala_sekolah') {
      if (!db.principalAuth.claimed) {
        res.status(400).json({
          error: 'Akun Kepala Sekolah belum diaktifkan. Silakan lakukan aktivasi akun terlebih dahulu.',
        });
        return;
      }
      if (!db.principalAuth.enabled) {
        res.status(403).json({
          error: 'Akses login Kepala Sekolah sedang dinonaktifkan oleh Staf Administrasi.',
        });
        return;
      }

      const passMatch = verifySecretHash(cleanPass, db.principalAuth.passwordHash);
      const codeMatch = verifySchoolAccessCode(cleanCode, db);

      if (!passMatch || !codeMatch) {
        res.status(401).json({
          error: 'Password atau kode akses Kepala Sekolah tidak valid.',
        });
        return;
      }

      db.principalAuth.namaLengkap = cleanNama;
      writeDb(db);

      const token = signToken(cleanNama, 'kepala_sekolah');
      res.json({
        token,
        user: {
          namaLengkap: cleanNama,
          role: 'kepala_sekolah',
        },
      });
      return;
    }

    if (!db.auth.claimed) {
      res.status(400).json({
        error: 'Akun Staf Administrasi belum diaktifkan. Silakan lakukan aktivasi awal.',
      });
      return;
    }

    const passMatch = verifySecretHash(cleanPass, db.auth.passwordHash);
    const codeMatch = verifySchoolAccessCode(cleanCode, db);

    if (!passMatch || !codeMatch) {
      res.status(401).json({
        error: 'Password atau kode akses tidak valid.',
      });
      return;
    }

    db.auth.namaLengkap = cleanNama;
    writeDb(db);

    const token = signToken(cleanNama, 'staf');
    res.json({
      token,
      user: {
        namaLengkap: cleanNama,
        role: 'staf',
      },
    });
  });

  // Reset password by verifying valid Kode Akses Sekolah
  app.post('/api/auth/reset-password', (req: Request, res: Response) => {
    const db = ensureDb();
    const { role: rawRole, kodeAkses, newPassword } = (req.body ?? {}) as Record<
      string,
      unknown
    >;

    const role: UserRole =
      rawRole === 'kepala_sekolah' ? 'kepala_sekolah' : 'staf';

    if (role === 'kepala_sekolah' && !db.principalAuth.claimed) {
      res.status(400).json({
        error: 'Akun Kepala Sekolah belum diaktifkan.',
      });
      return;
    }
    if (role === 'staf' && !db.auth.claimed) {
      res.status(400).json({
        error: 'Akun Staf Administrasi belum diaktifkan. Silakan isi formulir Aktivasi Akun Staf Awal.',
      });
      return;
    }

    const cleanCode = typeof kodeAkses === 'string' ? kodeAkses.trim() : '';
    const cleanNewPass = typeof newPassword === 'string' ? newPassword : '';

    if (!cleanCode || !cleanNewPass) {
      res.status(400).json({
        error: 'Kode Akses dan Password Baru wajib diisi.',
      });
      return;
    }

    if (cleanNewPass.length < 4 || cleanNewPass.length > 100) {
      res.status(400).json({ error: 'Password baru minimal 4 karakter.' });
      return;
    }

    const codeMatch = verifySchoolAccessCode(cleanCode, db);

    if (!codeMatch) {
      res.status(401).json({
        error: 'Kode Akses tidak sesuai.',
      });
      return;
    }

    if (role === 'kepala_sekolah') {
      db.principalAuth.passwordHash = hashSecret(cleanNewPass);
    } else {
      db.auth.passwordHash = hashSecret(cleanNewPass);
    }
    writeDb(db);

    res.json({
      ok: true,
      message: 'Password berhasil diperbarui. Silakan login menggunakan password baru Anda.',
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.json({
      user: {
        namaLengkap: req.user!.namaLengkap,
        role: req.user!.role,
      },
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.user?.jti) {
      revokedJti.add(req.user.jti);
    }
    res.json({ ok: true });
  });

  app.post(
    '/api/auth/update-credentials',
    requireAuth,
    (req: AuthenticatedRequest, res: Response) => {
      const db = ensureDb();
      const role = req.user!.role;
      const {
        currentPassword,
        newNamaLengkap,
        newPassword,
        newKodeAkses,
      } = (req.body ?? {}) as Record<string, unknown>;

      const curPass = typeof currentPassword === 'string' ? currentPassword : '';
      const activeHash =
        role === 'kepala_sekolah' ? db.principalAuth.passwordHash : db.auth.passwordHash;
      if (!verifySecretHash(curPass, activeHash)) {
        res.status(401).json({ error: 'Password saat ini tidak sesuai.' });
        return;
      }

      if (typeof newNamaLengkap === 'string' && newNamaLengkap.trim()) {
        const cleanNama = newNamaLengkap.trim();
        if (cleanNama.length < 2 || cleanNama.length > 80) {
          res.status(400).json({
            error: 'Nama lengkap minimal 2 karakter (maksimal 80 karakter).',
          });
          return;
        }
        if (role === 'kepala_sekolah') {
          db.principalAuth.namaLengkap = cleanNama;
        } else {
          db.auth.namaLengkap = cleanNama;
        }
      }

      if (typeof newPassword === 'string' && newPassword.length > 0) {
        if (newPassword.length < 4 || newPassword.length > 100) {
          res.status(400).json({ error: 'Password baru minimal 4 karakter.' });
          return;
        }
        if (role === 'kepala_sekolah') {
          db.principalAuth.passwordHash = hashSecret(newPassword);
        } else {
          db.auth.passwordHash = hashSecret(newPassword);
        }
      }

      if (
        role === 'staf' &&
        typeof newKodeAkses === 'string' &&
        newKodeAkses.trim().length > 0
      ) {
        const cleanC = newKodeAkses.trim();
        if (cleanC.length < 4 || cleanC.length > 50) {
          res.status(400).json({ error: 'Kode akses baru minimal 4 karakter.' });
          return;
        }
        db.auth.accessCodeHash = hashSecret(cleanC);
      }

      writeDb(db);
      res.json({
        ok: true,
        namaLengkap:
          role === 'kepala_sekolah' ? db.principalAuth.namaLengkap : db.auth.namaLengkap,
      });
    }
  );

  // Staff-only management of Kepala Sekolah login access
  app.post(
    '/api/auth/setup-principal',
    requireAuth,
    requireRole('staf'),
    (req: AuthenticatedRequest, res: Response) => {
      const db = ensureDb();
      const {
        currentPassword,
        enabled,
        namaLengkap,
        newPassword,
      } = (req.body ?? {}) as Record<string, unknown>;

      const curPass = typeof currentPassword === 'string' ? currentPassword : '';
      if (!verifySecretHash(curPass, db.auth.passwordHash)) {
        res.status(401).json({ error: 'Password Staf Administrasi tidak sesuai.' });
        return;
      }

      const nextEnabled =
        typeof enabled === 'boolean' ? enabled : db.principalAuth.enabled;
      const cleanNama =
        typeof namaLengkap === 'string' && namaLengkap.trim()
          ? namaLengkap.trim()
          : db.principalAuth.namaLengkap || db.settings.namaKepalaSekolah;
      const cleanPass = typeof newPassword === 'string' ? newPassword : '';

      if (cleanNama.length < 2 || cleanNama.length > 80) {
        res.status(400).json({ error: 'Nama lengkap Kepala Sekolah minimal 2 karakter.' });
        return;
      }

      if (!db.principalAuth.claimed) {
        if (cleanPass.length < 4 || cleanPass.length > 100) {
          res.status(400).json({
            error: 'Password awal Kepala Sekolah minimal 4 karakter.',
          });
          return;
        }
        db.principalAuth = {
          claimed: true,
          enabled: nextEnabled,
          namaLengkap: cleanNama,
          passwordHash: hashSecret(cleanPass),
        };
      } else {
        if (cleanPass.length > 0) {
          if (cleanPass.length < 4 || cleanPass.length > 100) {
            res.status(400).json({
              error: 'Password baru Kepala Sekolah minimal 4 karakter.',
            });
            return;
          }
          db.principalAuth.passwordHash = hashSecret(cleanPass);
        }
        db.principalAuth.namaLengkap = cleanNama;
        db.principalAuth.enabled = nextEnabled;
      }

      writeDb(db);
      res.json({
        ok: true,
        principalAccess: {
          claimed: db.principalAuth.claimed,
          enabled: db.principalAuth.enabled,
          namaLengkap: db.principalAuth.namaLengkap,
        },
      });
    }
  );

  // Protected School Settings
  app.get('/api/settings', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = ensureDb();
    res.json({
      settings: db.settings,
      role: req.user!.role,
      envAccessCodeConfigured: Boolean(
        process.env.INVENTARISKU_ACCESS_CODE &&
          process.env.INVENTARISKU_ACCESS_CODE.trim().length > 0
      ),
      principalAccess:
        req.user!.role === 'staf'
          ? {
              claimed: db.principalAuth.claimed,
              enabled: db.principalAuth.enabled,
              namaLengkap: db.principalAuth.namaLengkap,
            }
          : undefined,
    });
  });

  app.put(
    '/api/settings',
    requireAuth,
    requireRole('staf'),
    (req: AuthenticatedRequest, res: Response) => {
      const db = ensureDb();
      const b = (req.body ?? {}) as Record<string, unknown>;
      const namaSekolah =
        typeof b.namaSekolah === 'string' ? b.namaSekolah.trim() : db.settings.namaSekolah;
      const alamatSekolah =
        typeof b.alamatSekolah === 'string'
          ? b.alamatSekolah.trim()
          : db.settings.alamatSekolah;
      const namaKepalaSekolah =
        typeof b.namaKepalaSekolah === 'string'
          ? b.namaKepalaSekolah.trim()
          : db.settings.namaKepalaSekolah;
      const nipKepalaSekolah =
        typeof b.nipKepalaSekolah === 'string'
          ? b.nipKepalaSekolah.trim()
          : db.settings.nipKepalaSekolah;
      const namaStafAdministrasi =
        typeof b.namaStafAdministrasi === 'string'
          ? b.namaStafAdministrasi.trim()
          : db.settings.namaStafAdministrasi;
      const logoDataUrl =
        typeof b.logoDataUrl === 'string' ? b.logoDataUrl : db.settings.logoDataUrl;

      if (!namaSekolah || namaSekolah.length > 120) {
        res.status(400).json({ error: 'Nama sekolah wajib diisi (maksimal 120 karakter).' });
        return;
      }
      if (!isValidLogoDataUrl(logoDataUrl)) {
        res.status(400).json({
          error: 'Format logo tidak valid. Unggah file PNG, JPG, atau WEBP maksimal 500 KB.',
        });
        return;
      }

      db.settings = {
        namaSekolah,
        alamatSekolah,
        namaKepalaSekolah,
        nipKepalaSekolah,
        namaStafAdministrasi,
        logoDataUrl,
      };
      writeDb(db);
      res.json({ settings: db.settings });
    }
  );

  // Protected Inventory CRUD (read allowed for both roles; write restricted to staf)
  app.get('/api/inventory', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const db = ensureDb();
    res.json({ items: db.inventory });
  });

  app.post(
    '/api/inventory',
    requireAuth,
    requireRole('staf'),
    (req: AuthenticatedRequest, res: Response) => {
      const validation = validateInventoryPayload(req.body);
      if (!validation.valid || !validation.data) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const db = ensureDb();
      const duplicate = db.inventory.find(
        (item) => item.kodeBarang.toUpperCase() === validation.data!.kodeBarang
      );
      if (duplicate) {
        res.status(409).json({
          error: `Kode barang "${validation.data.kodeBarang}" sudah digunakan oleh "${duplicate.namaBarang}".`,
        });
        return;
      }

      const newItem: InventoryRecord = {
        id: crypto.randomUUID(),
        ...validation.data,
      };
      db.inventory.unshift(newItem);
      writeDb(db);
      res.status(201).json({ item: newItem });
    }
  );

  app.put(
    '/api/inventory/:id',
    requireAuth,
    requireRole('staf'),
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const validation = validateInventoryPayload(req.body);
      if (!validation.valid || !validation.data) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const db = ensureDb();
      const idx = db.inventory.findIndex((item) => item.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Data barang tidak ditemukan.' });
        return;
      }

      const duplicate = db.inventory.find(
        (item) =>
          item.kodeBarang.toUpperCase() === validation.data!.kodeBarang &&
          item.id !== id
      );
      if (duplicate) {
        res.status(409).json({
          error: `Kode barang "${validation.data.kodeBarang}" sudah digunakan oleh "${duplicate.namaBarang}".`,
        });
        return;
      }

      const updated: InventoryRecord = {
        id,
        ...validation.data,
      };
      db.inventory[idx] = updated;
      writeDb(db);
      res.json({ item: updated });
    }
  );

  app.delete(
    '/api/inventory/:id',
    requireAuth,
    requireRole('staf'),
    (req: AuthenticatedRequest, res: Response) => {
      const { id } = req.params;
      const db = ensureDb();
      const idx = db.inventory.findIndex((item) => item.id === id);
      if (idx === -1) {
        res.status(404).json({ error: 'Data barang tidak ditemukan.' });
        return;
      }
      const [removed] = db.inventory.splice(idx, 1);
      writeDb(db);
      res.json({ ok: true, removedId: removed.id });
    }
  );

  app.post(
    '/api/inventory/reset-demo',
    requireAuth,
    requireRole('staf'),
    (_req: AuthenticatedRequest, res: Response) => {
      const db = ensureDb();
      db.inventory = structuredClone(SAMPLE_INVENTORY);
      writeDb(db);
      res.json({ items: db.inventory });
    }
  );

  // Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`INVENTARISKU server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
