# SI-TAMU DPRD Kota Cirebon — Backend (REST API)

Lapisan **back end** aplikasi SI-TAMU DPRD Kota Cirebon. Dibangun dengan
**Node.js + Express**, berfungsi sebagai satu-satunya jalur akses ke basis data
**Supabase** (PostgreSQL + Storage). Frontend di folder `frontend/` tidak lagi
mengakses Supabase secara langsung — semua operasi data melewati API ini.

## Instalasi & Menjalankan

```bash
cd backend
npm install
cp .env.example .env   # lalu isi sesuai kebutuhan
npm start              # atau: npm run dev (auto-reload)
```

Server berjalan di `http://localhost:3000`. Frontend statis otomatis tersaji di
`http://localhost:3000/index.html`.

### Dua mode penyimpanan

| Mode | Kondisi | Deskripsi |
|------|---------|-----------|
| **Supabase** | `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` terisi di `.env` | Data ke tabel `buku_tamu`, surat ke bucket Storage `arsip-surat`. Service role key hanya dipakai di server, tidak pernah dikirim ke browser. |
| **Demo** | Variabel Supabase kosong | Penyimpanan file JSON (`data/demo-db.json`) + folder `data/uploads/`. Cocok untuk pengujian tanpa internet/Supabase. |

## Skema Basis Data

Lihat `backend/supabase-schema.sql` — berisi definisi tabel `buku_tamu`,
index, bucket Storage `arsip-surat`, serta contoh kebijakan RLS (Row Level
Security). Karena seluruh akses kini melewati backend (service role), tabel
dapat dikunci penuh dengan RLS (`ENABLE ROW LEVEL SECURITY` tanpa policy publik)
sehingga tabel tidak dapat diakses langsung dari klien mana pun.

## Autentikasi

- `POST /api/auth/login` memverifikasi kredensial (Supabase Auth bila aktif,
  bila tidak kredensial `ADMIN_USERNAME`/`ADMIN_PASSWORD` dari `.env`).
- Login yang berhasil mengembalikan **token acak** (128-bit) yang berlaku 12 jam.
- Endpoint bertanda 🔒 mensyaratkan header `Authorization: Bearer <token>`.

## Daftar Endpoint

| Metode | Endpoint | Akses | Deskripsi |
|--------|----------|-------|-----------|
| GET | `/api/health` | Publik | Status server & mode penyimpanan. |
| POST | `/api/auth/login` | Publik | Login admin → `{ token, user }`. |
| POST | `/api/auth/logout` 🔒 | Admin | Mencabut token sesi. |
| GET | `/api/auth/session` 🔒 | Admin | Memeriksa sesi token aktif. |
| POST | `/api/auth/change-password` 🔒 | Admin | Ganti kata sandi (mode demo). |
| GET | `/api/visits/next-id` | Publik | Preview ID tiket berikutnya (`TM-YYYYMMDD-001`). |
| GET | `/api/visits` 🔒 | Admin | Seluruh data kunjungan (terbaru dulu). |
| POST | `/api/visits` | Publik | Registrasi kunjungan baru. `multipart/form-data`, field file opsional `surat_file` (wajib untuk Audiensi). |
| PATCH | `/api/visits/:idKunjungan/status` 🔒 | Admin | Ubah status (`Menunggu`, `Diterima`, `Dijadwalkan`, `Selesai`). |
| GET | `/api/files/:name` | Publik | Ambil arsip surat (hanya mode demo). |

### Contoh: registrasi kunjungan

```bash
curl -X POST http://localhost:3000/api/visits \
  -F "jenis_kunjungan=Audiensi / Penyampaian Aspirasi" \
  -F "nama_lengkap=Ahmad Fauzi, S.H." \
  -F "asal_instansi=Paguyuban Warga Kejaksan" \
  -F "no_wa=081234567890" \
  -F "tujuan=Komisi IV" \
  -F "jumlah_peserta=12" \
  -F "keperluan=Penyampaian aspirasi sentra batik" \
  -F "surat_file=@surat-permohonan.pdf"
```

### Contoh: login & akses data admin

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"cirebon2026"}' | jq -r .token)

curl http://localhost:3000/api/visits -H "Authorization: Bearer $TOKEN"
```

## Validasi Sisi Server

Backend memvalidasi ulang seluruh input dari frontend (jangan percaya klien):

- Field wajib kunjungan, format nomor WhatsApp (9–15 digit).
- Lampiran: maksimal **5 MB**, hanya **PDF/JPG/JPEG/PNG** (cek ekstensi + MIME).
- Lampiran **wajib** untuk jenis kunjungan *Audiensi / Penyampaian Aspirasi*.
- Nilai status hanya salah satu dari `STATUS_OPTIONS`.
