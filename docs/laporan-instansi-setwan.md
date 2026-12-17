# LAPORAN PENERAPAN SISTEM INFORMASI BUKU TAMU DAN PENGAJUAN AUDIENSI (SI-TAMU)

> **DRAFT** — Dokumen laporan kepada instansi (Sekretariat DPRD Kota Cirebon).
> Bagian bertanda **[TODO]** perlu dilengkapi data resmi instansi (nomor surat,
> nama pejabat, tanggal, angka kunjungan aktual, dsb.) sebelum dicetak/dikirim.

---

KOP SURAT / INSTANSI PELAKSANA
**[TODO: identitas penyusun/tim, mis. nama, jabatan, unit kerja]**

Nomor  : **[TODO: nomor surat/laporan]**
Lampiran: 1 (satu) berkas
Perihal: **Laporan Perkembangan Penerapan Sistem Informasi Buku Tamu dan Pengajuan Audiensi (SI-TAMU) di Sekretariat DPRD Kota Cirebon**

Kepada Yth.
**Sekretaris DPRD Kota Cirebon**
di Tempat

---

## I. PENDAHULUAN

Sehubungan dengan upaya peningkatan kualitas pelayanan publik dan ketertiban
arsip di lingkungan Sekretariat DPRD (Setwan) Kota Cirebon, telah dikembangkan
**Sistem Informasi Buku Tamu dan Pengajuan Audiensi (SI-TAMU)** — aplikasi web
yang mendigitalisasi pendataan tamu, pengajuan audiensi, arsip surat
permohonan, serta penyusunan laporan kunjungan.

Laporan ini disusun untuk menyampaikan gambaran umum sistem, kemajuan
pengembangan, manfaat yang diperoleh instansi, serta rencana tindak lanjut.

## II. DASAR DAN TUJUAN

1. Dasar: **[TODO: mis. Peraturan/Instruksi Sekretaris DPRD tentang tata
   tertib pendataan tamu; program digitalisasi layanan; SK tim pengembang]**
2. Tujuan:
   - menertibkan pendataan kunjungan tamu yang selama ini dilakukan manual;
   - mengintegrasikan arsip surat permohonan audiensi dengan data kunjungan;
   - mempercepat rekapitulasi dan penyusunan laporan berkala Bagian Humas &
     Protokol;
   - memberikan bukti registrasi resmi (ID tiket) kepada setiap tamu.

## III. GAMBARAN UMUM SISTEM

### 3.1 Modul dan Pengguna

| No | Modul | Pengguna | Fungsi |
|----|-------|----------|--------|
| 1 | Formulir Buku Tamu & Pengajuan Audiensi | Tamu (publik) | Mengisi data kunjungan, mengunggah surat permohonan, menerima bukti tiket |
| 2 | Portal Admin | Petugas Humas & Protokol | Verifikasi, penjadwalan, perubahan status, pratinjau arsip surat, hubungi tamu via WhatsApp |
| 3 | Cetak Laporan Resmi | Petugas / pimpinan | Laporan kunjungan per periode dengan kop resmi dan tanda tangan |
| 4 | Poster QR Code | Petugas | Kode QR lobi yang mengarahkan tamu langsung ke formulir daring |

### 3.2 Alur Kerja Sistem

1. Tamu mengakses formulir (melalui QR Code di lobi atau tautan daring), lalu
   memilih jenis kunjungan: **Tamu Umum**, **Kunjungan Kerja (Kunker)**, atau
   **Audiensi/Penyampaian Aspirasi**.
2. Tamu melengkapi identitas (nama, asal instansi, nomor WhatsApp), tujuan
   bagian/AKD, jumlah peserta (untuk rombongan), dan keperluan.
3. Untuk pengajuan **Audiensi**, tamu **wajib** mengunggah surat permohonan/
   pengantar (PDF/JPG/PNG, maksimal 5 MB). Sistem otomatis menamai arsip
   dengan nomor tiket, misalnya `TM-20261215-001_paguyuban-warga-kejaksan.pdf`.
4. Sistem menerbitkan **ID tiket** (contoh: `TM-20261215-001`) sebagai bukti
   registrasi yang dapat dicetak dan ditunjukkan kepada resepsionis.
5. Petugas memantau permohonan pada dashboard: memverifikasi, mengubah status
   (**Menunggu → Diterima → Dijadwalkan → Selesai**), meninjau arsip surat,
   dan menghubungi tamu melalui WhatsApp dengan draf pesan yang sudah tersusun.
6. Laporan kunjungan per periode dapat dicetak resmi kapan saja.

### 3.3 Tata Kelola Data dan Keamanan

- Sistem menerapkan pemisahan **front end** (antarmuka) dan **back end**
  (server API): seluruh data kunjungan hanya dapat diakses melalui server
  resmi Setwan dengan otorisasi sesi petugas.
- Data tamu tidak tersebar pada perangkat pribadi; tersimpan terpusat pada
  basis data instansi (Supabase/PostgreSQL) beserta arsip surat digitalnya.
- Akses dashboard dibatasi oleh login petugas; sesi otomatis berakhir dalam
  12 jam.

## IV. KEMAJUAN PENGEMBANGAN

| Komponen | Status | Keterangan |
|----------|--------|------------|
| Formulir registrasi tamu | ✅ Selesai | Termasuk validasi dan bukti tiket cetak |
| Arsip surat permohonan | ✅ Selesai | Unggah, penamaan otomatis, pratinjau & unduh |
| Dashboard admin (statistik, filter, status) | ✅ Selesai | Termasuk pesan WhatsApp terisi otomatis |
| Laporan resmi per periode | ✅ Selesai | Siap cetak dengan kop dan tanda tangan |
| Poster QR Code lobi | ✅ Selesai | Dapat dicetak dari dashboard |
| Keamanan akses (login petugas, server terpusat) | ✅ Selesai | Sesi token, validasi ganda |
| **[TODO]** Uji coba lapangan bersama petugas | ⏳ Direncanakan | **[TODO: tanggal]**
| **[TODO]** Integrasi notifikasi WhatsApp otomatis | ⏳ Direncanakan | Tahap lanjutan |

## V. MANFAAT BAGI INSTANSI

1. **Tertib administrasi** — setiap kunjungan tercatat lengkap dengan nomor
   tiket unik, terarsip dalam basis data instansi.
2. **Arsip surat tertata** — surat permohonan audiensi tersimpan digital,
   tertaut langsung dengan data kunjungan, dan dapat ditinjau/diunduh petugas.
3. **Efisiensi petugas** — rekapitulasi harian/bulanan tidak lagi disusun
   manual; laporan resmi dapat dicetak dalam hitungan menit.
4. **Pelayanan tamu lebih cepat** — tamu menerima bukti registrasi seketika;
   resepsionis cukup memeriksa nomor tiket tanpa penulisan ulang.
5. **Data pendukung kebijakan** — statistik kunjungan (per jenis, per AKD/
   bagian tujuan) tersedia sebagai bahan laporan pimpinan.

## VI. KENDALA DAN RENCANA TINDAK LANJUT

**Kendala** **[TODO: sesuaikan]**

1. Pengujian lapangan dan pelatihan petugas belum dilaksanakan.
2. Kebijakan teknis pendukung (penanggung jawab server, jadwal pencadangan
   data, retensi arsip) masih perlu ditetapkan.

**Rencana tindak lanjut**

1. Uji coba operasional bersama petugas Bagian Humas & Protokol pada
   **[TODO: rentang waktu]**.
2. Pelatihan singkat penggunaan dashboard bagi petugas resepsionis dan humas.
3. Penyusunan SOP pendataan tamu digital (melampirkan daftar pertanyaan
   standar petugas — terlampir).
4. Pengembangan lanjutan: notifikasi WhatsApp otomatis dan penerapan peran
   pengguna bertingkat.

## VII. PENUTUP

Demikian laporan ini disampaikan. Atas perhatian dan dukungan Bapak/Ibu
pimpinan, kami mengucapkan terima kasih.

<br>

Kota Cirebon, **[TODO: tanggal]**

**[TODO: nama dan jabatan penanggung jawab]**
NIP. **[TODO]**

---

### LAMPIRAN

1. Tangkapan layar antarmuka (formulir tamu, dashboard admin, laporan).
2. Panduan singkat penggunaan untuk petugas.
3. Daftar pertanyaan standar pendataan tamu oleh resepsionis (dokumen
   `docs/pertanyaan-resepsionis.md`).
