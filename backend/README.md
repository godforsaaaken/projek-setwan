# SI-TAMU DPRD Kota Cirebon — Cloudflare

Deployment aplikasi menggunakan Cloudflare Workers untuk API dan frontend,
D1 untuk data kunjungan, serta bucket R2 privat untuk lampiran surat. Browser
tidak terhubung langsung ke D1/R2. Lampiran hanya dapat diambil oleh admin
yang memiliki sesi valid.

## Menyiapkan deployment

1. Buat akun Cloudflare yang dimiliki institusi, aktifkan MFA, lalu masuk:

   ```bash
   cd backend
   npm install
   npx wrangler login
   ```

2. Buat database dan bucket:

   ```bash
   npx wrangler d1 create si-tamu-db --config ../wrangler.jsonc
   npx wrangler r2 bucket create si-tamu-arsip-surat --config ../wrangler.jsonc
   ```

   Salin `database_id` dari output D1 ke `database_id` di `wrangler.jsonc`.
   Jangan deploy sebelum nilai pengganti `REPLACE_WITH_D1_DATABASE_ID` sudah
   diganti dengan ID dari akun Cloudflare.

3. Terapkan skema:

   ```bash
   npm run cf:migrate:remote
   ```

4. Simpan kredensial admin sebagai Worker secrets. Gunakan kata sandi unik
   minimal 16 karakter; jangan masukkan nilainya ke GitHub, source code, atau
   file `.dev.vars` yang di-commit.

   ```bash
   npx wrangler secret put ADMIN_USERNAME --config ../wrangler.jsonc
   npx wrangler secret put ADMIN_PASSWORD --config ../wrangler.jsonc
   ```

5. Deploy:

   ```bash
   npm run cf:deploy
   ```

   URL Worker akan menyajikan frontend dan API di origin yang sama. GitHub
   tetap hanya digunakan untuk source code dan konfigurasi, bukan data live.

## Pengembangan lokal dengan Cloudflare bindings

```bash
cd backend
npm install
cp ../.dev.vars.example ../.dev.vars
# Ubah ADMIN_PASSWORD menjadi kata sandi lokal yang unik.
npm run cf:migrate:local
npm run cf:dev
```

`.dev.vars` diabaikan Git. D1 dan R2 lokal Wrangler terpisah dari akun Cloudflare
dan tidak berisi data produksi.

`npm start`/`npm run dev` menjalankan server Express lama untuk demo lokal saja.
Server itu bukan target deployment produksi Cloudflare; kredensial demo dan
penyimpanan lokalnya tidak cocok untuk data resmi.

## API dan penyimpanan

| Metode | Endpoint | Akses |
|---|---|---|
| GET | `/api/health` | Publik |
| POST | `/api/auth/login` | Publik |
| POST | `/api/auth/logout` | Admin |
| GET | `/api/auth/session` | Admin |
| GET | `/api/visits/next-id` | Publik |
| GET | `/api/visits` | Admin |
| POST | `/api/visits` | Publik; `multipart/form-data` |
| PATCH | `/api/visits/:idKunjungan/status` | Admin |
| GET | `/api/files/:idKunjungan` | Admin |

Worker memvalidasi input lagi di server, membatasi lampiran menjadi 5 MB,
menerima PDF/JPG/JPEG/PNG dengan pemeriksaan signature file, dan menyimpan
lampiran dalam bucket R2 privat. Tiket dialokasikan secara atomik di D1.
Token sesi acak disimpan sebagai hash di D1 dan kedaluwarsa setelah 12 jam.

## Data, backup, dan produksi

- Migrasi hanya membuat skema baru; **tidak mengimpor** data dari localStorage,
  Supabase, atau file demo. Data localStorage juga hanya berada di browser yang
  membuatnya.
- D1 menyediakan pemulihan point-in-time sesuai plan, tetapi itu bukan satu-
  satunya backup. Sebelum data resmi digunakan, siapkan ekspor berkala yang
  disimpan di lokasi terpisah dan uji proses pemulihannya.
- Sebelum memasukkan data pengunjung sungguhan, pastikan Setwan menyetujui
  pemilik akun, data yang dikumpulkan, lokasi/pemrosesan data, retensi,
  penanganan permintaan subjek data, serta penanggung jawab operasional.
- Free tier adalah batas penggunaan, bukan jaminan biaya nol atau layanan
  gratis selamanya. Pantau batas dan perubahan plan Cloudflare.
- Sebelum membuka formulir ke internet, aktifkan proteksi bot (misalnya
  Cloudflare Turnstile) dan pembatasan laju untuk endpoint login serta
  pendaftaran agar penyalahgunaan tidak menghabiskan kuota.

Skema D1 ada di `backend/migrations/0001_initial.sql`; konfigurasi deployment
ada di `wrangler.jsonc`.
