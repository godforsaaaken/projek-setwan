# DRAFT PAPER AKADEMIK

> **STATUS: DRAFT (BASE DRAFT)** — Proyek SI-TAMU DPRD Kota Cirebon belum sepenuhnya
> selesai. Bagian yang masih menunggu hasil pengujian, data lapangan, tangkapan
> layar final, atau keputusan pembimbing ditandai dengan **[TODO: …]**.
> Struktur mengikuti pola umum penulisan ilmiah sistem informasi (Pendahuluan –
> Tinjauan Pustaka – Metodologi – Hasil dan Pembahasan – Penutup) dan dapat
> disesuaikan dengan template institusi.

---

## JUDUL (calon)

Beberapa alternatif judul — pilih salah satu setelah diskusi dengan pembimbing:

1. **Rancang Bangun Sistem Informasi Buku Tamu dan Pengajuan Audiensi Berbasis Web dengan Arsitektur Client–Server (Studi Kasus: Sekretariat DPRD Kota Cirebon)**
2. **Penerapan Arsitektur REST API pada Sistem Manajemen Kunjungan Tamu Sekretariat DPRD Kota Cirebon**
3. **Digitalisasi Buku Tamu Sekretariat DPRD Kota Cirebon Menggunakan Node.js/Express dan Supabase**

**[TODO: finalisasi judul; tambahkan nama penulis, NIM, institusi, dan tahun]**

---

## ABSTRAK (draf)

**[TODO: tulis ulang setelah Bab IV selesai; panjang ±150–250 kata + 3–5 kata kunci]**

Sekretariat Dewan Perwakilan Rakyat Daerah (Setwan DPRD) Kota Cirebon masih
melaksanakan pendataan tamu secara manual melalui buku tamu fisik, sehingga
terdapat kendala pada rekapitulasi, penyimpanan arsip surat permohonan, serta
pelacakan status kunjungan. Penelitian ini bertujuan merancang bangun
**SI-TAMU DPRD Kota Cirebon**, yaitu sistem informasi buku tamu dan pengajuan
audiensi berbasis web dengan arsitektur client–server yang memisahkan secara
tegas lapisan front end dan back end. Front end dibangun dengan HTML, CSS, dan
JavaScript murni, sedangkan back end berupa REST API Node.js/Express yang
menjadi satu-satunya jalur akses ke basis data Supabase (PostgreSQL dan object
storage). Metode pengembangan yang digunakan adalah **[TODO: waterfall /
prototyping — sesuaikan]**. Hasil pengembangan berupa tiga modul utama:
(1) formulir registrasi tamu daring dengan unggah surat permohonan, (2)
dashboard admin untuk verifikasi dan penjadwalan kunjungan, dan (3) cetak
laporan resmi berkala. **[TODO: ringkas hasil pengujian — fungsionalitas,
keamanan, atau pengujian pengguna]**

**Kata kunci:** buku tamu digital, audiensi, DPRD, REST API, arsitektur
client–server, Node.js, Supabase.

---

## BAB I — PENDAHULUAN

### 1.1 Latar Belakang

Dewan Perwakilan Rakyat Daerah (DPRD) Kota Cirebon, melalui Sekretariat DPRD
(Setwan), menerima berbagai jenis kunjungan setiap harinya: kunjungan tamu
umum, kunjungan kerja (kunker) dari instansi daerah lain, serta audiensi dan
penyampaian aspirasi warga. Seluruh proses tersebut menuntut pencatatan yang
tertib, tidak hanya untuk keperluan protokol penerimaan, tetapi juga sebagai
arsip resmi dan bahan laporan berkala.

Selama ini pendataan tamu dilakukan secara manual:

1. **Buku tamu fisik** — data ditulis tangan sehingga rawan tidak lengkap,
   sulit dibaca, dan tidak dapat langsung direkapitulasi.
2. **Arsip surat permohonan audiensi** — surat fisik/scanner disimpan
   terpisah dari data kunjungan, sehingga petugas kesulitan mencocokkan
   surat dengan jadwal kunjungan.
3. **Pelacakan status kunjungan** — tidak ada mekanisme baku untuk mengetahui
   apakah sebuah permohonan sudah diverifikasi, dijadwalkan, atau selesai.
4. **Rekapitulasi laporan** — laporan bulanan disusun manual, memakan waktu
   dan rentan salah hitung.

Fenomena tersebut menunjukkan kesenjangan antara kebutuhan tata kelola
kunjungan yang cepat, terarsip rapi, dan dapat dilaporkan, dengan sarana
pendataan yang masih manual. Di sisi lain, pemerintah daerah didorong
menghadirkan layanan yang transparan dan responsif sejalan dengan agenda
*electronic government* (e-Gov).

Atas dasar itu dikembangkan **SI-TAMU DPRD Kota Cirebon**: aplikasi web buku
tamu dan pengajuan audiensi yang memisahkan lapisan **front end** (antarmuka
pengguna) dan **back end** (REST API dan basis data), sehingga sistem mudah
dipelihara, aman, dan dapat dikembangkan ke platform lain (mobile, kiosk lobi)
tanpa mengubah ulang sisi server.

**[TODO: tambahkan 1–2 data/fakta pendukung, mis. jumlah kunjungan rata-rata
per bulan di Setwan Kota Cirebon hasil observasi atau wawancara petugas.]**

### 1.2 Rumusan Masalah

1. Bagaimana merancang bangun sistem informasi buku tamu dan pengajuan
   audiensi berbasis web di Sekretariat DPRD Kota Cirebon?
2. Bagaimana memisahkan lapisan front end dan back end sehingga akses basis
   data tidak dilakukan langsung oleh klien?
3. Bagaimana mengelola arsip digital surat permohonan audiensi agar terhubung
   langsung dengan data kunjungan terkait?
4. **[TODO: opsional]** Sejauh mana tingkat kebergunaan (usability) sistem
   menurut petugas dan tamu?

### 1.3 Tujuan Penelitian

1. Menghasilkan aplikasi web buku tamu dan pengajuan audiensi untuk
   Sekretariat DPRD Kota Cirebon.
2. Menerapkan arsitektur client–server berbasis REST API (Node.js/Express)
   dengan basis data Supabase.
3. Menyediakan mekanisme arsip surat permohonan digital yang terekam otomatis
   pada data kunjungan.
4. Menyediakan dashboard admin dan laporan cetak resmi bagi Bagian Humas &
   Protokol.

### 1.4 Manfaat Penelitian

- **Bagi instansi** — meningkatkan ketertiban pendataan tamu, mempercepat
  rekapitulasi, dan merapikan arsip surat permohonan.
- **Bagi masyarakat/tamu** — registrasi kunjungan lebih mudah, mendapat bukti
  tiket (ID kunjungan) yang dapat ditunjukkan kepada resepsionis.
- **Bagi akademik** — menjadi contoh penerapan arsitektur front end–back end
  terpisah dengan REST API pada layanan pemerintahan daerah.

### 1.5 Batasan Masalah

1. Sistem mencakup tiga peran: **tamu** (publik), **admin/petugas** (Humas &
   Protokol), dan **server** (backend + Supabase).
2. Jenis kunjungan dibatasi tiga kategori: Tamu Umum, Kunjungan Kerja (Kunker),
   dan Audiensi/Penyampaian Aspirasi.
3. Lampiran surat dibatasi format PDF/JPG/JPEG/PNG dengan ukuran maksimal 5 MB.
4. Notifikasi konfirmasi dilakukan melalui tautan WhatsApp yang dibuat manual
   oleh petugas (bukan integrasi WhatsApp API otomatis).
5. **[TODO: sesuaikan dengan lingkup final, mis. jumlah pengguna admin, dsb.]**

---

## BAB II — TINJAUAN PUSTAKA

### 2.1 Landasan Teori

- **Sistem informasi** — definisi, komponen (input, proses, output), dan
  perannya dalam organisasi pemerintahan. *([TODO: rujukan, mis. Laudon &
  Laudon])*
- **Buku tamu digital** — definisi dan hasil penelitian terdahulu tentang
  digitalisasi buku tamu instansi. *([TODO: 2–3 jurnal terkait])*
- **DPRD dan Sekretariat DPRD** — kedudukan Sekretariat DPRD sebagai unsur
  pendukung unsur pelaksana DPRD sesuai UU No. 17 Tahun 2003 dan Perda
  terkait; tugas Bagian Humas & Protokol dalam menerima tamu. *([TODO:
  rujukan regulasi])*
- **Arsitektur client–server dan REST API** — prinsip REST (stateless,
  resource-based, uniform interface), pemisahan tanggung jawab front
  end/back end, serta keuntungannya (scalability, keamanan, reusable).
  *([TODO: rujukan, mis. Fielding 2000; Richardson & Ruby])*
- **Node.js dan Express** — runtime JavaScript sisi server dan framework web
  minimalis untuk membangun REST API.
- **Supabase (PostgreSQL + Storage)** — platform *backend-as-a-service*
  berbasis PostgreSQL dengan object storage dan Row Level Security (RLS).

### 2.2 Penelitian Terkait

**[TODO: buat tabel perbandingan 3–5 penelitian sejenis (penulis, tahun,
metode, hasil, perbedaan dengan penelitian ini). Kolom "perbedaan" diarahkan
kepada: (a) arsitektur front end–back end terpisah, (b) konteks Setwan DPRD,
(c) pengelolaan arsip surat terintegrasi.]**

### 2.3 Kerangka Pemikiran

**[TODO: gambar bagan]**

Masalah (pendataan manual) → Kebutuhan sistem → Perancangan (arsitektur
client–server, basis data, antarmuka) → Implementasi (front end, REST API,
Supabase) → Pengujian → Hasil (sistem buku tamu & audiensi digital).

---

## BAB III — METODOLOGI

### 3.1 Metode Pengembangan

**[TODO: pilih dan argumenkan; default di bawah memakai waterfall]**

Metode yang digunakan adalah *waterfall* dengan tahapan: (1) analisis
kebutuhan, (2) perancangan, (3) implementasi, (4) pengujian, (5) pemeliharaan.
Alasan: kebutuhan sistem relatif jelas dan stabil karena mengacu pada proses
bisnis baku layanan tamu Sekretariat DPRD.

### 3.2 Analisis Kebutuhan

**Kebutuhan fungsional**

| Kode | Kebutuhan | Aktor |
|------|-----------|-------|
| F-01 | Mengisi formulir registrasi kunjungan (jenis, identitas, tujuan, keperluan) | Tamu |
| F-02 | Mengunggah surat permohonan/pengantar (wajib untuk Audiensi) | Tamu |
| F-03 | Menerima bukti registrasi berupa ID tiket (`TM-YYYYMMDD-NNN`) yang dapat dicetak | Tamu |
| F-04 | Login admin dengan sesi token (kedaluwarsa 12 jam) | Petugas |
| F-05 | Melihat statistik kunjungan (hari ini, menunggu, audiensi, bulan ini) | Petugas |
| F-06 | Mencari dan memfilter data kunjungan (kata kunci, tujuan, status, tanggal) | Petugas |
| F-07 | Mengubah status kunjungan (Menunggu → Diterima/Dijadwalkan/Selesai) | Petugas |
| F-08 | Melihat/mengunduh arsip surat permohonan dari data kunjungan | Petugas |
| F-09 | Menyusun pesan konfirmasi WhatsApp ke tamu | Petugas |
| F-10 | Mencetak laporan resmi kunjungan per periode | Petugas |
| F-11 | Mencetak poster QR Code berisi URL formulir untuk lobi | Petugas |

**Kebutuhan non-fungsional**

| Kode | Kebutuhan |
|------|-----------|
| NF-01 | Validasi input ganda: sisi klien dan sisi server (ukuran/mime file, format nomor WhatsApp, field wajib). |
| NF-02 | Klien tidak boleh mengakses basis data langsung; semua operasi melewati REST API dengan otorisasi token. |
| NF-03 | Antarmuka responsif (dapat dipakai dari ponsel) dan siap cetak (bukti tiket & laporan). |
| NF-04 | Sistem tetap dapat didemokan tanpa koneksi Supabase (fallback mode penyimpanan lokal). |
| NF-05 | **[TODO: target kinerja, mis. waktu respons < 2 detik; hasil pengukuran di Bab IV]** |

### 3.3 Perancangan

#### 3.3.1 Arsitektur Sistem (front end dan back end terpisah)

Sistem dibangun dalam dua direktori terpisah yang berkomunikasi melalui HTTP/JSON:

```
┌─────────────────────────────┐         ┌──────────────────────────────────┐
│  FRONT END (frontend/)      │  HTTP   │  BACK END (backend/)             │
│  ├─ index.html  (form tamu) │ ──────► │  Express REST API (server.js)    │
│  ├─ admin.html  (dashboard) │  JSON   │  ├─ /api/auth/*   (login, sesi)  │
│  ├─ laporan.html(cetak)     │ ◄────── │  ├─ /api/visits/* (kunjungan)    │
│  └─ js/config.js (service)  │         │  └─ validasi & otorisasi token   │
└─────────────────────────────┘         └───────────────┬──────────────────┘
                                                        │ service role key
                                        ┌───────────────▼──────────────────┐
                                        │  SUPABASE                        │
                                        │  ├─ PostgreSQL: tabel buku_tamu  │
                                        │  └─ Storage: bucket arsip-surat  │
                                        └──────────────────────────────────┘
```

Prinsip pemisahan:

1. **Front end** hanya berisi presentasi dan orkestrasi permintaan. Tidak ada
   kredensial basis data di sisi klien.
2. **Back end** menjadi satu-satunya penjaga basis data (memakai *service role
   key* di server), melakukan validasi ulang seluruh input, menerbitkan token
   sesi admin (berlaku 12 jam), dan menghasilkan ID tiket berurutan harian
   (`TM-YYYYMMDD-NNN`).
3. Tabel `buku_tamu` dikunci dengan *Row Level Security* tanpa policy publik,
   sehingga tidak dapat diakses langsung dari luar backend.
4. Disediakan **fallback mode** (localStorage) untuk demonstrasi tanpa server —
   berguna saat presentasi serta sebagai strategi degradasi layanan.

#### 3.3.2 Perancangan Basis Data

Tabel utama `buku_tamu` (PostgreSQL):

| Kolom | Tipe | Keterangan |
|-------|------|------------|
| id | UUID PK | Identitas baris |
| id_kunjungan | TEXT UNIQUE | ID tiket, format `TM-YYYYMMDD-NNN` |
| jenis_kunjungan | TEXT | Tamu Umum / Kunker / Audiensi |
| nama_lengkap | TEXT | Nama tamu |
| asal_instansi | TEXT | Instansi/komunitas asal |
| no_wa | TEXT | Nomor WhatsApp |
| tujuan | TEXT | Pimpinan/Komisi I–IV/Sekwan/Bagian |
| jumlah_peserta | INTEGER | Default 1 |
| keperluan | TEXT | Topik/aspirasi |
| status_kunjungan | TEXT | Menunggu/Diterima/Dijadwalkan/Selesai |
| surat_nama_file, surat_url, surat_mime | TEXT | Arsip surat permohonan |
| tanggal_kunjungan | DATE | Tanggal kunjungan |
| created_at | TIMESTAMPTZ | Waktu registrasi |

**[TODO: tambahkan ERD lengkap, kamus data, dan rancangan bucket Storage.]**

#### 3.3.3 Perancangan Antarmuka

**[TODO: sertakan mockup/screenshot setiap halaman: (a) formulir tamu,
(b) kartu bukti registrasi, (c) login admin, (d) dashboard admin dengan
statistik & tabel, (e) modal pratinjau surat, (f) poster QR, (g) halaman
laporan cetak.]**

### 3.4 Alat dan Bahan

- Bahasa: HTML5, CSS3, JavaScript (ES2020) — klien; Node.js — server.
- Framework server: Express; *middleware*: multer (unggah berkas), cors.
- Basis data & storage: Supabase (PostgreSQL, Storage).
- Perangkat lunak pendukung: **[TODO: editor, browser, alat uji].**

---

## BAB IV — HASIL DAN PEMBAHASAN

> **Catatan:** bab ini masih draf karena pengujian menyeluruh belum dilakukan.

### 4.1 Hasil Implementasi

#### 4.1.1 Struktur Proyek (front end dan back end terpisah)

```
projek setwan/
├── frontend/                 ← FRONT END (presentasi)
│   ├── index.html            Formulir tamu & bukti registrasi
│   ├── admin.html            Login + dashboard admin
│   ├── laporan.html          Laporan resmi siap cetak
│   ├── css/style.css
│   └── js/
│       ├── config.js         Konfigurasi + lapisan service (panggil REST API / fallback)
│       ├── auth.js           Autentikasi admin (token API / lokal)
│       ├── tamu.js           Logika halaman tamu
│       ├── admin.js          Logika dashboard admin
│       └── laporan.js        Logika laporan
└── backend/                  ← BACK END (REST API + data)
    ├── server.js             Express REST API (satu-satunya jalur ke Supabase)
    ├── supabase-schema.sql   Skema tabel, index, bucket, RLS
    ├── .env.example          Contoh konfigurasi
    └── README.md             Dokumentasi API
```

#### 4.1.2 REST API

| Metode | Endpoint | Akses | Fungsi |
|--------|----------|-------|--------|
| GET | `/api/health` | Publik | Status server & mode penyimpanan |
| POST | `/api/auth/login` | Publik | Login admin → token |
| POST | `/api/auth/logout` | Admin | Cabut token |
| GET | `/api/auth/session` | Admin | Cek sesi aktif |
| POST | `/api/auth/change-password` | Admin | Ganti kata sandi |
| GET | `/api/visits/next-id` | Publik | Preview ID tiket berikutnya |
| GET | `/api/visits` | Admin | Seluruh data kunjungan |
| POST | `/api/visits` | Publik | Registrasi kunjungan (multipart, lampiran opsional/wajib audiensi) |
| PATCH | `/api/visits/:id/status` | Admin | Ubah status kunjungan |
| GET | `/api/files/:name` | Publik | Ambil arsip surat (mode demo) |

#### 4.1.3 Fitur Utama yang Telah Terbangun

1. **Formulir tamu dinamis** — jumlah peserta hanya muncul untuk Kunker/
   Audiensi; unggah surat wajib khusus Audiensi; nama arsip otomatis
   `TM-YYYYMMDD-NNN_slug-instansi.ext`.
2. **Kartu bukti registrasi** — ID tiket + rincian kunjungan, dapat dicetak
   tamu sebagai bukti kepada resepsionis.
3. **Dashboard admin** — empat statistik ringkas, filter pencarian, ubah
   status kunjungan, pratinjau/unduh surat, pesan WhatsApp otomatis terisi,
   poster QR Code lobi.
4. **Laporan resmi** — filter periode tanggal, kop Sekretariat DPRD, tanda
   tangan, siap cetak.
5. **Mode ganda** — Supabase (produksi) dan fallback lokal (demo) tanpa
   mengubah kode halaman.

### 4.2 Hasil Pengujian

**[TODO — lakukan dan tuliskan:]**

1. **Pengujian fungsional (black box)** — buat tabel: skenario, hasil
   diharapkan, hasil aktual, status. Mulai dari skenario yang telah lolos
   uji coba manual: registrasi tanpa/ dengan lampiran, penolakan lampiran
   >5 MB/berformat salah, audiensi tanpa surat (ditolak 400), akses data
   admin tanpa token (ditolak 401), login salah, ubah status.
2. **Pengujian keamanan** — verifikasi bahwa klien tidak memegang kredensial
   basis data; token kedaluwarsa; validasi ulang di server.
3. **Pengujian usability / UAT** — kuesioner petugas dan tamu
   **[TODO: instrumen & hasil]**.
4. **Pengukuran kinerja** — waktu respons endpoint utama **[TODO]**.

### 4.3 Pembahasan

**[TODO: bandingkan hasil dengan kebutuhan (Bab III), diskusikan keterbatasan
(mis. belum ada notifikasi WhatsApp otomatis, belum ada multi-level role),
dan implikasi arsitektur terpisah terhadap pengembangan lanjutan (aplikasi
mobile dapat memakai API yang sama).]**

---

## BAB V — PENUTUP

### 5.1 Kesimpulan

**[TODO: tulis setelah Bab IV final. Kerangka:]**

1. Terbangun sistem informasi buku tamu dan pengajuan audiensi berbasis web
   untuk Sekretariat DPRD Kota Cirebon dengan fitur … .
2. Pemisahan front end dan back end melalui REST API berhasil diterapkan;
   klien tidak lagi menyimpan kredensial basis data dan seluruh akses data
   terotorisasi token.
3. Arsip surat permohonan tersimpan terhubung langsung dengan data kunjungan.

### 5.2 Saran

1. Integrasi notifikasi WhatsApp otomatis (WhatsApp Business API).
2. Penerapan multi-level peran (resepsionis, humas, pimpinan).
3. Pengembangan klien tambahan (aplikasi mobile/kios lobi) yang memanfaatkan
   REST API yang sama.
4. **[TODO: tambahkan saran hasil UAT]**

---

## DAFTAR PUSTAKA (draf)

**[TODO: lengkapi dan rapikan dengan gaya selingkung institusi.]**

- Fielding, R. T. (2000). *Architectural Styles and the Design of Network-based
  Software Architectures*. University of California, Irvine.
- Laudon, K. C., & Laudon, J. P. *(tahun)*. *Management Information Systems*.
  Pearson.
- Node.js Foundation. *Node.js Documentation*. https://nodejs.org/docs/
- OpenJS Foundation. *Express — Node.js web application framework*.
  https://expressjs.com/
- Supabase. *Supabase Documentation*. https://supabase.com/docs
- Undang-Undang Republik Indonesia Nomor 17 Tahun 2003 tentang Keuangan Negara.
- **[TODO: 2–3 jurnal buku tamu digital / e-government 5 tahun terakhir]**
