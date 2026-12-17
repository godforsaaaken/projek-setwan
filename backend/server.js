/**
 * ============================================================================
 * SI-TAMU DPRD KOTA CIREBON - REST API Backend (Sekretariat DPRD)
 * ----------------------------------------------------------------------------
 * Arsitektur client-server:
 *   Frontend (frontend/)  --HTTP/JSON-->  Backend ini (server.js)  --> Supabase
 *
 * Dua mode operasi (dipilih otomatis berdasarkan isi .env):
 *   1. MODE SUPABASE : SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY terisi.
 *                      Data kunjungan disimpan di tabel `buku_tamu`,
 *                      lampiran surat diunggah ke bucket Storage `arsip-surat`.
 *   2. MODE DEMO     : variabel Supabase kosong. Backend memakai penyimpanan
 *                      file JSON lokal (backend/data/demo-db.json) dan folder
 *                      uploads (backend/data/uploads). Untuk demo & pengujian.
 *
 * Menjalankan:  cd backend && npm install && npm start
 * API docs    : backend/README.md
 * ============================================================================
 */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const multer = require("multer");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const TABLE = process.env.SUPABASE_TABLE || "buku_tamu";
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "arsip-surat";

const SUPABASE_URL = (process.env.SUPABASE_URL || "").trim().replace(/\/+$/, "");
const SUPABASE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
const IS_SUPABASE_MODE = Boolean(SUPABASE_URL && SUPABASE_KEY);

const ADMIN_USERNAME = (process.env.ADMIN_USERNAME || "admin").trim();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "cirebon2026";
const ADMIN_DISPLAY_NAME = process.env.ADMIN_DISPLAY_NAME || "Admin Humas & Protokol";

const STATUS_OPTIONS = ["Menunggu", "Diterima", "Dijadwalkan", "Selesai"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME = ["application/pdf", "image/jpeg", "image/png"];

// ---------------------------------------------------------------------------
// Penyimpanan MODE DEMO (JSON file + folder uploads)
// ---------------------------------------------------------------------------
const DATA_DIR = path.join(__dirname, "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");
const DEMO_DB_PATH = path.join(DATA_DIR, "demo-db.json");

function ensureDemoDirs() {
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readDemoRecords() {
  ensureDemoDirs();
  try {
    const parsed = JSON.parse(fs.readFileSync(DEMO_DB_PATH, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    return [];
  }
}

function writeDemoRecords(records) {
  ensureDemoDirs();
  fs.writeFileSync(DEMO_DB_PATH, JSON.stringify(records, null, 2));
}

// ---------------------------------------------------------------------------
// Utilitas bersama
// ---------------------------------------------------------------------------
function getLocalDateParts(dateObj) {
  const d = dateObj || new Date();
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return { yyyymmdd: `${yyyy}${mm}${dd}`, isoDate: `${yyyy}-${mm}-${dd}` };
}

function computeNextVisitId(records, dateObj) {
  const { yyyymmdd } = getLocalDateParts(dateObj);
  const prefix = `TM-${yyyymmdd}-`;
  let maxSeq = 0;
  (records || []).forEach((item) => {
    const code = String(item.id_kunjungan || "");
    if (code.startsWith(prefix)) {
      const seq = parseInt(code.slice(prefix.length), 10);
      if (!Number.isNaN(seq) && seq > maxSeq) maxSeq = seq;
    }
  });
  return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
}

function slugify(text) {
  return (
    String(text || "tamu")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "tamu"
  );
}

function buildRenamedFileName(visitId, instansi, originalFilename) {
  const parts = String(originalFilename || "").split(".");
  const ext = parts.length > 1 ? parts.pop().toLowerCase() : "pdf";
  return `${visitId}_${slugify(instansi)}.${ext}`;
}

function httpError(res, status, message) {
  return res.status(status).json({ error: message });
}

// ---------------------------------------------------------------------------
// Lapisan akses data (Supabase REST via fetch, atau file demo)
// ---------------------------------------------------------------------------
const supabaseHeaders = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  "Content-Type": "application/json"
};

async function dbListVisits() {
  if (IS_SUPABASE_MODE) {
    const url = `${SUPABASE_URL}/rest/v1/${TABLE}?select=*&order=created_at.desc`;
    const resp = await fetch(url, { headers: supabaseHeaders });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Supabase list gagal (${resp.status}): ${text}`);
    }
    return resp.json();
  }
  return readDemoRecords().sort(
    (a, b) => new Date(b.created_at) - new Date(a.created_at)
  );
}

async function dbInsertVisit(record) {
  if (IS_SUPABASE_MODE) {
    const resp = await fetch(`${SUPABASE_URL}/rest/v1/${TABLE}`, {
      method: "POST",
      headers: { ...supabaseHeaders, Prefer: "return=representation" },
      body: JSON.stringify(record)
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Supabase insert gagal (${resp.status}): ${text}`);
    }
    const rows = await resp.json();
    return Array.isArray(rows) ? rows[0] : rows;
  }
  const local = Object.assign({ id: `demo-${crypto.randomUUID()}` }, record);
  const all = readDemoRecords();
  all.unshift(local);
  writeDemoRecords(all);
  return local;
}

async function dbUpdateStatus(idKunjungan, newStatus) {
  if (IS_SUPABASE_MODE) {
    const url = `${SUPABASE_URL}/rest/v1/${TABLE}?id_kunjungan=eq.${encodeURIComponent(
      idKunjungan
    )}`;
    const resp = await fetch(url, {
      method: "PATCH",
      headers: { ...supabaseHeaders, Prefer: "return=representation" },
      body: JSON.stringify({ status_kunjungan: newStatus })
    });
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Supabase update gagal (${resp.status}): ${text}`);
    }
    const rows = await resp.json();
    if (!rows || rows.length === 0) {
      throw new Error("Data kunjungan tidak ditemukan.");
    }
    return rows[0];
  }
  const all = readDemoRecords();
  const idx = all.findIndex((r) => r.id_kunjungan === idKunjungan);
  if (idx === -1) throw new Error("Data kunjungan tidak ditemukan.");
  all[idx].status_kunjungan = newStatus;
  writeDemoRecords(all);
  return all[idx];
}

async function storageUpload(fileName, buffer, mimeType) {
  if (IS_SUPABASE_MODE) {
    const resp = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodeURIComponent(fileName)}`,
      {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          "Content-Type": mimeType
        },
        body: buffer
      }
    );
    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`Upload storage gagal (${resp.status}): ${text}`);
    }
    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${fileName}`;
  }
  ensureDemoDirs();
  const safeName = path.basename(fileName);
  fs.writeFileSync(path.join(UPLOADS_DIR, safeName), buffer);
  return `/api/files/${encodeURIComponent(safeName)}`;
}

// ---------------------------------------------------------------------------
// Autentikasi admin: token acak disimpan di memori (expired 12 jam)
// ---------------------------------------------------------------------------
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
/** @type {Map<string, {username:string, displayName:string, expiresAt:number}>} */
const activeTokens = new Map();

function issueToken(user) {
  const token = crypto.randomBytes(32).toString("hex");
  activeTokens.set(token, {
    username: user.username,
    displayName: user.displayName,
    expiresAt: Date.now() + TOKEN_TTL_MS
  });
  return token;
}

function getSessionByToken(token) {
  const session = activeTokens.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    activeTokens.delete(token);
    return null;
  }
  return session;
}

function revokeToken(token) {
  activeTokens.delete(token);
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const session = token ? getSessionByToken(token) : null;
  if (!session) {
    return httpError(res, 401, "Sesi tidak valid atau telah berakhir. Silakan login kembali.");
  }
  req.adminSession = session;
  req.adminToken = token;
  next();
}

/**
 * Verifikasi kredensial admin.
 * Mode Supabase: coba verifikasi via Supabase Auth (email + password);
 * jika Supabase Auth tidak memiliki user tersebut, jatuh ke kredensial .env.
 */
async function verifyAdminCredentials(username, password) {
  if (IS_SUPABASE_MODE) {
    try {
      const resp = await fetch(
        `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email: username, password })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const email = data && data.user && data.user.email;
        if (email) {
          return { username: email, displayName: email };
        }
      }
    } catch (err) {
      // Lanjut ke verifikasi kredensial .env di bawah.
    }
  }
  if (
    username.toLowerCase() === ADMIN_USERNAME.toLowerCase() &&
    password === ADMIN_PASSWORD
  ) {
    return { username: ADMIN_USERNAME, displayName: ADMIN_DISPLAY_NAME };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Upload lampiran (multer, memory storage)
// ---------------------------------------------------------------------------
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE }
});

function validateSuratFile(file, isRequired) {
  if (!file) {
    return isRequired ? "Surat permohonan/pengantar wajib diunggah untuk pengajuan Audiensi." : null;
  }
  const ext = file.originalname.split(".").pop().toLowerCase();
  const mimeOk = !file.mimetype || ALLOWED_MIME.includes(file.mimetype);
  const extOk = ["pdf", "jpg", "jpeg", "png"].includes(ext);
  if (!extOk || !mimeOk) {
    return "Format file harus berupa PDF, JPG, JPEG, atau PNG.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "Ukuran file maksimal adalah 5 MB.";
  }
  return null;
}

// ---------------------------------------------------------------------------
// Aplikasi Express
// ---------------------------------------------------------------------------
const app = express();
app.use(express.json({ limit: "1mb" }));

const corsOrigin = process.env.CORS_ORIGIN || "*";
app.use(cors({ origin: corsOrigin === "*" ? true : corsOrigin.split(",").map((s) => s.trim()) }));

// Penyajian frontend statis (opsional, praktis untuk demo satu server)
app.use(express.static(path.join(__dirname, "..", "frontend")));

// Penyajian arsip surat MODE DEMO
app.get("/api/files/:name", (req, res) => {
  const safeName = path.basename(req.params.name);
  const filePath = path.join(UPLOADS_DIR, safeName);
  if (IS_SUPABASE_MODE || !fs.existsSync(filePath)) {
    return httpError(res, 404, "File tidak ditemukan.");
  }
  res.sendFile(filePath);
});

// --- Health check -----------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    mode: IS_SUPABASE_MODE ? "supabase" : "demo",
    instansi: "Sekretariat DPRD Kota Cirebon",
    time: new Date().toISOString()
  });
});

// --- Autentikasi ------------------------------------------------------------
app.post("/api/auth/login", async (req, res) => {
  try {
    const username = String((req.body && req.body.username) || "").trim();
    const password = String((req.body && req.body.password) || "");
    if (!username || !password) {
      return httpError(res, 400, "Nama pengguna dan kata sandi wajib diisi.");
    }
    const user = await verifyAdminCredentials(username, password);
    if (!user) {
      return httpError(res, 401, "Nama pengguna atau kata sandi admin salah.");
    }
    const token = issueToken(user);
    res.json({
      token,
      user: { username: user.username, displayName: user.displayName }
    });
  } catch (err) {
    return httpError(res, 500, err.message || "Gagal memproses login.");
  }
});

app.post("/api/auth/logout", authMiddleware, (req, res) => {
  revokeToken(req.adminToken);
  res.json({ ok: true });
});

app.get("/api/auth/session", authMiddleware, (req, res) => {
  res.json({
    authenticated: true,
    username: req.adminSession.username,
    displayName: req.adminSession.displayName
  });
});

app.post("/api/auth/change-password", authMiddleware, (req, res) => {
  if (IS_SUPABASE_MODE) {
    return httpError(
      res,
      400,
      "Pengubahan kata sandi dikelola Supabase Auth (dashboard Supabase)."
    );
  }
  const oldPassword = String((req.body && req.body.oldPassword) || "");
  const newPassword = String((req.body && req.body.newPassword) || "");
  if (oldPassword !== ADMIN_PASSWORD) {
    return httpError(res, 400, "Kata sandi lama tidak sesuai.");
  }
  if (newPassword.length < 6) {
    return httpError(res, 400, "Kata sandi baru minimal 6 karakter.");
  }
  process.env.ADMIN_PASSWORD = newPassword;
  res.json({ ok: true, message: "Kata sandi admin berhasil diperbarui (MODE DEMO, runtime)." });
});

// --- Kunjungan --------------------------------------------------------------
app.get("/api/visits/next-id", async (req, res) => {
  try {
    const records = await dbListVisits();
    res.json({ nextId: computeNextVisitId(records, new Date()) });
  } catch (err) {
    return httpError(res, 500, err.message || "Gagal menghitung ID tiket berikutnya.");
  }
});

app.get("/api/visits", authMiddleware, async (req, res) => {
  try {
    const records = await dbListVisits();
    res.json({ data: records });
  } catch (err) {
    return httpError(res, 500, err.message || "Gagal memuat data kunjungan.");
  }
});

app.post("/api/visits", upload.single("surat_file"), async (req, res) => {
  try {
    const body = req.body || {};
    const jenisKunjungan = String(body.jenis_kunjungan || "").trim();
    const namaLengkap = String(body.nama_lengkap || "").trim();
    const asalInstansi = String(body.asal_instansi || "").trim();
    const noWa = String(body.no_wa || "").trim();
    const tujuan = String(body.tujuan || "").trim();
    const keperluan = String(body.keperluan || "").trim();
    const jumlahPeserta = Number(body.jumlah_peserta) || 1;

    const jenisOptions = ["Tamu Umum", "Kunjungan Kerja (Kunker)", "Audiensi / Penyampaian Aspirasi"];
    if (!jenisOptions.includes(jenisKunjungan)) {
      return httpError(res, 400, "Jenis kunjungan tidak valid.");
    }
    if (!namaLengkap) return httpError(res, 400, "Nama lengkap wajib diisi.");
    if (!asalInstansi) return httpError(res, 400, "Asal instansi / komunitas / masyarakat wajib diisi.");
    if (!/^\d{9,15}$/.test(noWa)) {
      return httpError(res, 400, "Nomor WhatsApp wajib diisi dengan format angka yang valid (9–15 digit).");
    }
    if (!tujuan) return httpError(res, 400, "Tujuan Bagian / AKD wajib dipilih.");
    if (!keperluan) return httpError(res, 400, "Keperluan / topik aspirasi wajib diisi.");
    if (jumlahPeserta < 1) return httpError(res, 400, "Jumlah peserta minimal 1 orang.");

    const isAudiensi = jenisKunjungan === "Audiensi / Penyampaian Aspirasi";
    const fileError = validateSuratFile(req.file, isAudiensi);
    if (fileError) return httpError(res, 400, fileError);

    const records = await dbListVisits();
    const visitId = computeNextVisitId(records, new Date());

    let suratNamaFile = "";
    let suratUrl = "";
    let suratMime = "";
    if (req.file) {
      suratNamaFile = buildRenamedFileName(visitId, asalInstansi, req.file.originalname);
      suratMime = req.file.mimetype || "application/pdf";
      suratUrl = await storageUpload(suratNamaFile, req.file.buffer, suratMime);
    }

    const now = new Date();
    const record = {
      id_kunjungan: visitId,
      jenis_kunjungan: jenisKunjungan,
      nama_lengkap: namaLengkap,
      asal_instansi: asalInstansi,
      no_wa: noWa,
      tujuan: tujuan,
      jumlah_peserta: jenisKunjungan === "Tamu Umum" ? 1 : jumlahPeserta,
      keperluan: keperluan,
      status_kunjungan: "Menunggu",
      surat_nama_file: suratNamaFile,
      surat_url: suratUrl,
      surat_mime: suratMime,
      tanggal_kunjungan: getLocalDateParts(now).isoDate,
      created_at: now.toISOString()
    };

    const saved = await dbInsertVisit(record);
    res.status(201).json({ data: saved });
  } catch (err) {
    return httpError(res, 500, err.message || "Gagal menyimpan registrasi kunjungan.");
  }
});

app.patch("/api/visits/:idKunjungan/status", authMiddleware, async (req, res) => {
  try {
    const newStatus = String((req.body && req.body.status) || "").trim();
    if (!STATUS_OPTIONS.includes(newStatus)) {
      return httpError(res, 400, "Status kunjungan tidak valid.");
    }
    const updated = await dbUpdateStatus(req.params.idKunjungan, newStatus);
    res.json({ data: updated });
  } catch (err) {
    const status = err.message && err.message.includes("tidak ditemukan") ? 404 : 500;
    return httpError(res, status, err.message || "Gagal memperbarui status.");
  }
});

// --- 404 & error handler ----------------------------------------------------
app.use("/api", (req, res) => httpError(res, 404, "Endpoint API tidak ditemukan."));

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg =
      err.code === "LIMIT_FILE_SIZE"
        ? "Ukuran file maksimal adalah 5 MB."
        : `Gagal mengunggah lampiran: ${err.message}`;
    return httpError(res, 400, msg);
  }
  return httpError(res, 500, err.message || "Terjadi kesalahan pada server.");
});

app.listen(PORT, () => {
  console.log(`SI-TAMU DPRD Kota Cirebon - backend berjalan di http://localhost:${PORT}`);
  console.log(`Mode penyimpanan: ${IS_SUPABASE_MODE ? "Supabase" : "Demo (file lokal)"}`);
  console.log(`Frontend tersaji di http://localhost:${PORT}/index.html`);
});
