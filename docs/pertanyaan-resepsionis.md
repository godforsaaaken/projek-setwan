# INSTRUMEN PENGUMPULAN DATA — WAWANCARA / KUESIONER PETUGAS FRONT DESK & RESEPSIONIS

## Sekretariat DPRD (Setwan) Kota Cirebon — Pengembangan SI-TAMU

> **Tujuan:** memetakan alur kerja, kendala, dan kebutuhan petugas
> resepsionis/front desk Bagian Humas & Protokol sebagai dasar validasi dan
> penyempurnaan sistem informasi buku tamu & pengajuan audiensi (SI-TAMU).
> Jawaban responden dipetakan langsung ke keputusan desain (lihat kolom
> "Mempengaruhi" pada setiap bagian).
>
> - Format: wawancara semi-terstruktur (pilihan ganda + isian + skala 1–5).
> - Estimasi durasi: 30–45 menit per responden.
> - Responden: **[TODO: target 2–4 orang]** petugas resepsionis/front desk
>   dan/atau staf Bagian Humas & Protokol yang melayani tamu harian.
> - Hasil wawancara dipakai untuk melengkapi Bab III (analisis kebutuhan)
>   dan Bab IV (pengujian usability) draft paper.

---

## IDENTITAS RESPONDEN

| Data                                                | Isian                                                   |
| --------------------------------------------------- | ------------------------------------------------------- |
| Nama (opsional)                                     |                                                         |
| Jabatan / unit kerja                                |                                                         |
| Lama bekerja menangani tamu di Setwan               | ______ tahun/bulan                                      |
| Perangkat yang biasa dipakai saat bertugas          | ☐ PC/laptop ☐ Tablet ☐ HP pribadi ☐ lainnya: ______ |
| Pernah memakai sistem buku tamu digital sebelumnya? | ☐ Pernah (sebutkan: ______) ☐ Belum pernah            |

---

## BAGIAN A — ALUR KERJA SAAT INI (baseline)

**A1.** Kira-kira berapa jumlah tamu yang Anda datangi pada hari biasa?
Hari ramai?

☐ < 5  ☐ 5–10  ☐ 11–20  ☐ > 20  — Hari ramai: ______

**A2.** Jam berapa puncak kunjungan tamu? ☐ 07.00–09.00 ☐ 09.00–11.00
☐ 13.00–15.00 ☐ 15.00–selesai ☐ merata

**A3.** Saat ini data tamu dicatat di mana? *(boleh pilih lebih dari satu)*

☐ Buku tamu fisik  ☐ Excel/Google Sheets  ☐ Disampaikan lisan ke humas
☐ Lainnya: ______

**A4.** Jelaskan urutan langkah Anda ketika tamu datang, dari tamu masuk
sampai diterima bagian tujuan:

---

---

---

**A5.** Siapa saja yang menerima salinan data tamu setelah Anda mendata?
☐ Petugas humas ☐ Bagian tujuan ☐ Sekretaris DPRD ☐ Tidak diteruskan
☐ Lainnya: ______

*Mempengaruhi:* definisi alur kerja di Bab III, kebutuhan notifikasi antar-bagian.

---

## BAGIAN B — KENDALA PROSES MANUAL (pain points)

**B1.** Dari daftar berikut, seberapa sering Anda mengalami kendala ini?
*(skala 1 = hampir tidak pernah … 5 = sangat sering)*

| Kendala                                                                  | 1 | 2    | 3 | 4 | 5 |
| ------------------------------------------------------------------------ | - | ---- | - | - | - |
| Tamu menulis data tidak lengkap / tidak terbaca                          |   |      |   |   |   |
| Sulit mencocokkan surat permohonan dengan data tamu                      |   | makr |   |   |   |
| Tidak tahu status permohonan audiensi tamu (baru, dijadwalkan, selesai?) |   |      |   |   |   |
| Rekapitulasi harian/bulanan memakan waktu                                |   |      |   |   |   |
| Kesulitan mencari data tamu pada tanggal/kejadian tertentu               |   |      |   |   |   |
| Nomor kontak tamu tidak valid / sulit dihubungi                          |   |      |   |   |   |
| Rombongan (kunker) datang dengan jumlah peserta berbeda dari terdaftar   |   |      |   |   |   |

**B2.** Kendala lain yang paling mengganggu dalam pekerjaan Anda sehari-hari:

---

**B3.** Kira-kira berapa lama waktu yang habis untuk kegiatan pendataan &
rekapitulasi tamu dalam sehari? ☐ < 15 menit ☐ 15–30 menit ☐ 30–60 menit
☐ > 1 jam

*Mempengaruhi:* prioritas fitur; data kuantitatif untuk Bab I (latar belakang)
dan Bab IV (perbandingan sebelum–sesudah).

---

## C — VALIDASI KEBUTUHAN FITUR (sesuai rancangan SI-TAMU)

**C1.** Untuk setiap fitur rancangan berikut, beri penilaian kebutuhan
*(1 = tidak perlu … 5 = sangat perlu)* dan beri tanda jika ada koreksi:

| Fitur rancangan                                                                    | 1 | 2 | 3 | 4 | 5 | Koreksi/catatan |
| ---------------------------------------------------------------------------------- | - | - | - | - | - | --------------- |
| Formulir registrasi daring untuk tamu (via QR code di lobi)                        |   |   |   |   |   |                 |
| Bukti registrasi ber-ID tiket (mis. TM-20261215-001) yang dicetak/ditunjukkan tamu |   |   |   |   |   |                 |
| Unggah surat permohonan digital (wajib untuk audiensi)                             |   |   |   |   |   |                 |
| Dashboard petugas: daftar tamu + filter (tanggal, tujuan, status)                  |   |   |   |   |   |                 |
| Ubah status kunjungan: Menunggu → Diterima → Dijadwalkan → Selesai              |   |   |   |   |   |                 |
| Pratinjau & unduh arsip surat langsung dari dashboard                              |   |   |   |   |   |                 |
| Tombol draf pesan WhatsApp ke tamu (isi otomatis)                                  |   |   |   |   |   |                 |
| Statistik otomatis (kunjungan hari ini, menunggu, audiensi, bulan ini)             |   |   |   |   |   |                 |
| Laporan resmi per periode, siap cetak dengan kop Sekretariat                       |   |   |   |   |   |                 |
| Poster QR code untuk lobi                                                          |   |   |   |   |   |                 |

**C2.** Apakah kategori jenis kunjungan sudah tepat?
☐ Ya — sesuai kebutuhan  ☐ Perlu tambah: ____________  ☐ Perlu ubah: ____________
*(rancangan saat ini: Tamu Umum · Kunjungan Kerja (Kunker) · Audiensi/Penyampaian Aspirasi)*

**C3.** Apakah alur status kunjungan sudah tepat?
☐ Ya ☐ Perlu status tambahan, mis. **Ditolak / Ditunda**: ____________
☐ Usulan lain: ____________

**C4.** Siapa saja yang sebaiknya berhak masuk dashboard (level akses)?

☐ Resepsionis ☐ Staf Humas ☐ Kabag Humas & Protokol ☐ Sekretaris DPRD
☐ Lainnya: ______ — Apakah level akses perlu dibedakan (mis. resepsionis
hanya melihat, tidak mengubah status)? ☐ Ya ☐ Tidak

**C5.** Siapa yang berwenang mengubah status kunjungan?
☐ Resepsionis ☐ Staf humas ☐ Kabag ☐ Semua petugas admin

*Mempengaruhi:* opsi jenis kunjungan & status, desain peran/otorisasi (roadmap).

---

## D — PRIVASI & KEAMANAN DATA

**D1.** Data tamu (nama, instansi, nomor WhatsApp) sebaiknya dapat dilihat oleh:
☐ Hanya petugas yang login ☐ Semua pegawai Setwan ☐ Tidak ada ketentuan khusus

**D2.** Berapa lama arsip surat permohonan sebaiknya disimpan dalam sistem
sebelum diarsipkan/dihapus?

☐ 6 bulan ☐ 1 tahun ☐ 2 tahun ☐ Sesuai jadwal retensi arsip instansi: ______

**D3.** Apakah Anda memerlukan fitur pencetakan daftar hadir/hari ini setiap
pagi untuk kepentingan protokol? ☐ Ya ☐ Tidak — format: ______

*Mempengaruhi:* kebijakan akses, retensi arsip, fitur cetak harian.

---

## E — KEMUDAHAN PENGGUNAAN (usability)

**E1.** Setelah mencoba sistem (demo), beri penilaian *(1 = sangat tidak
setuju … 5 = sangat setuju):*

| Pernyataan                                                   | 1 | 2 | 3 | 4 | 5 |
| ------------------------------------------------------------ | - | - | - | - | - |
| Formulir tamu mudah diisi/dibantu diisi                      |   |   |   |   |   |
| Dashboard admin mudah dipahami pada pemakaian pertama        |   |   |   |   |   |
| Proses ubah status kunjungan cepat dan jelas                 |   |   |   |   |   |
| Laporan yang dihasilkan sesuai format yang instansi butuhkan |   |   |   |   |   |
| Saya yakin sistem ini membantu pekerjaan saya                |   |   |   |   |   |

**E2.** Bagian mana yang paling membingungkan / perlu diperbaiki?

---

**E3.** Jika tamu tidak pintar teknologi, apakah Anda cukup yakin membantunya
mendaftar melalui sistem ini? ☐ Ya ☐ Tidak — mengapa: ______

*Mempengaruhi:* penyempurnaan antarmuka; hasil pengujian usability Bab IV.

---

## F — HARAPAN PENGEMBANGAN LANJUTAN

**F1.** Fitur tambahan mana yang paling dibutuhkan? *(urutkan 3 prioritas
teratas: 1 = terpenting)*

- ☐ Notifikasi WhatsApp otomatis ke tamu saat status berubah
- ☐ Antrian kunjungan harian untuk resepsionis
- ☐ Penyimpanan ID kartu pegawai / plat nomor kendaraan tamu
- ☐ Foto grup rombongan terlampir pada data kunker
- ☐ Dashboard khusus pimpinan (ringkasan bulanan)
- ☐ Ekspor data ke Excel/PDF
- ☐ Lainnya: ____________

Prioritas: 1) ______  2) ______  3) ______

**F2.** Ketakutan/hambatan terbesar Anda jika sistem ini dioperasikan penuh?

---

**F3.** Saran lain untuk pengembang:

---

---

## G — PENUTUP

Terima kasih atas waktu dan masukan Bapak/Ibu. Ringkasan jawaban akan
dipakai untuk penyempurnaan sistem, dan hasil pelatihan/pengujian lanjutan
akan disampaikan kembali.

---

# LAMPIRAN 1 — Petunjuk Pelaksanaan Wawancara

1. Mulai dengan menjelaskan tujuan penelitian dan menjaga kerahasiaan jawaban.
2. Minta responden mencoba demo (formulir tamu + dashboard) **sebelum**
   menjawab Bagian E.
3. Rekam jawaban langsung ke tabel; untuk Bagian A4 dan B2 gunakan kata
   kunci jawaban (bukan kata demi kata) agar mudah dianalisis.
4. Setelah wawancara, petakan jawaban ke tabel analisis berikut.

## Tabel Pemetaan Jawaban → Keputusan Desain

| Jawaban wawancara                | Berkas/Bagian yang diperbarui                                |
| -------------------------------- | ------------------------------------------------------------ |
| B1–B3 (kendala & waktu)         | Draft paper — Bab I (data pendukung latar belakang)         |
| C2–C5 (kategori, status, peran) | `frontend/js/config.js` (opsi), roadmap peran pengguna     |
| D1–D3 (privasi & retensi)       | `backend/supabase-schema.sql` (kebijakan), SOP instansi    |
| E1–E3 (usability)               | Draft paper — Bab IV (hasil pengujian), perbaikan antarmuka |
| F1–F3 (harapan)                 | Laporan instansi — rencana tindak lanjut                    |

---

# LAMPIRAN 2 — Naskah Pendataan Tamu (bahan SOP, sekunder)

> Disimpan sebagai bahan SOP resepsionis setelah sistem berjalan; bukan
> instrumen penelitian. Urutan pertanyaan sama persis dengan kolom formulir.

## 1. Pembuka (sebelum mengisi formulir)

1. "Selamat pagi/siang, Bapak/Ibu. Sebelum masuk, izin mendata kunjungan
   Bapak/Ibu terlebih dahulu. Apakah sudah pernah mengisi formulir buku tamu
   daring hari ini?"
2. "Apakah Bapak/Ibu sudah memiliki nomor tiket kunjungan
   (contoh: TM-20261215-001)?"

> - **Sudah punya tiket** → lanjut ke **5. Verifikasi**.
> - **Belum** → bantu isi formulir, ajukan pertanyaan 2–4 secara berurutan.

## 2. Jenis Kunjungan

3. "Untuk keperluan apa kunjungan Bapak/Ibu hari ini — kunjungan pribadi
   (tamu umum), kunjungan kerja/rombongan instansi (kunker), atau menyampaikan
   aspirasi/audiensi?"

| Jawaban tamu             | Tindak lanjut                                               |
| ------------------------ | ----------------------------------------------------------- |
| Tamu Umum                | Lanjut pertanyaan 4–9; jumlah peserta diisi 1              |
| Kunjungan Kerja (Kunker) | Tanyakan jumlah peserta (pertanyaan 7)                      |
| Audiensi / Aspirasi      | **Wajib** tanyakan surat permohonan (pertanyaan 8–9) |

## 3. Identitas Tamu

4. "Boleh saya tahu nama lengkap Bapak/Ibu? (beserta gelar, jika ada)"
5. "Atas nama instansi/komunitas/organisasi apa kunjungan ini? Jika perorangan,
   boleh disebut asal daerah/alamat kelurahan?"
6. "Nomor WhatsApp yang aktif untuk dihubungi petugas konfirmasi jadwal?
   (kami konfirmasi melalui WhatsApp, bukan telepon)"

## 4. Rincian Keperluan

7. "Berapa jumlah seluruh peserta rombongan yang akan hadir?"
   *(hanya untuk Kunker dan Audiensi)*
8. "Keperluan/topik apa yang akan disampaikan? Bisa dijelaskan singkat agar
   kami teruskan ke bagian tujuan?"
9. "Apakah membawa surat permohonan atau surat pengantar?
   - Untuk **Audiensi**: surat wajib diunggah. 'Boleh saya bantu proses
     unggah suratnya sekarang? Format PDF atau foto/JPG, maksimal 5 MB.'
   - Untuk **Tamu Umum/Kunker**: surat opsional, tawarkan bantuan unggah
     bila ada."
10. "Ke bagian/unit mana kunjungan ini ditujukan?" *(pandu memilih salah
    satu: Pimpinan DPRD, Komisi I–IV, Sekretaris DPRD, Bagian Umum &
    Keuangan, Bagian Persidangan & Perundang-undangan, Bagian Humas &
    Protokol)*

## 5. Verifikasi Tamu yang Sudah Registrasi Daring

11. "Boleh saya lihat bukti tiket registrasinya?" *(cek nomor tiket pada
    dashboard admin / bukti cetak)*
12. "Apakah status kunjungan sudah dikonfirmasi melalui WhatsApp oleh petugas
    kami?" *(cek status: Menunggu / Diterima / Dijadwalkan / Selesai)*
13. "Apakah identitas dan jumlah peserta yang datang sesuai dengan yang
    terdaftar?" *(jika beda — catat perubahan dan beri tahu petugas humas)*

## 6. Penutup

14. "Baik Pak/Bu, datanya sudah kami terima dengan nomor tiket **[sebutkan]**.
    Silakan tunggu di ruang tunggu; petugas Bagian Humas & Protokol akan
    menghubungi/memandu Bapak/Ibu."
15. "Apakah ada yang ingin ditanyakan sebelumnya?"

## 7. Data Manual Saat Sistem/Network Gangguan

Jika sistem tidak dapat diakses, gunakan pertanyaan yang sama dan catat pada
formulir kertas cadangan dengan urutan kolom berikut (agar mudah dipindahkan
kembali ke sistem):

1. Jenis kunjungan: ________
2. Nama lengkap: ________
3. Asal instansi/komunitas: ________
4. Nomor WhatsApp: ________
5. Tujuan bagian/AKD: ________
6. Jumlah peserta: ________
7. Keperluan/topik: ________
8. Surat permohonan: ada / tidak (jenis berkas: ________)
