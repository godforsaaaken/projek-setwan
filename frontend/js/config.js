/**
 * SI-TAMU DPRD KOTA CIREBON
 * Konfigurasi Aplikasi, REST API Cloudflare & Fallback Mode (localStorage)
 * -------------------------------------------------------------------------------
 * Semua akses data produksi dilakukan ke REST API Worker. D1 dan R2 tidak
 * pernah diakses langsung oleh browser.
 */

(function (global) {
  "use strict";

  const SI_TAMU_CONFIG = {
    INSTANSI_NAMA: "Sekretariat DPRD Kota Cirebon",
    INSTANSI_ALAMAT: "Jl. Siliwangi No. 109, Kebonbaru, Kec. Kejaksan, Kota Cirebon, Jawa Barat 45121",
    INSTANSI_KONTAK: "Telp. (0231) 202278 • Pos-el: sekretariat.dprd@cirebonkota.go.id",

    // Same-origin API for Cloudflare Workers and the local Express demo server.
    // Opening the files directly keeps the localStorage demo mode available.
    API_BASE_URL: global.location.protocol === "file:" ? "" : "/api",

    // Kunci penyimpanan token sesi admin (dipakai bersama js/auth.js)
    ADMIN_TOKEN_KEY: "si_tamu_cirebon_admin_token_v1",

    LOCAL_STORAGE_KEY: "si_tamu_dprd_cirebon_records_v1",
    MAX_FILE_SIZE_BYTES: 5 * 1024 * 1024, // 5 MB
    ALLOWED_EXTENSIONS: ["pdf", "jpg", "jpeg", "png"],
    ALLOWED_MIME_TYPES: ["application/pdf", "image/jpeg", "image/png"],
    JENIS_KUNJUNGAN_OPTIONS: [
      "Tamu Umum",
      "Kunjungan Kerja (Kunker)",
      "Audiensi / Penyampaian Aspirasi"
    ],
    TUJUAN_OPTIONS: [
      "Pimpinan DPRD",
      "Komisi I",
      "Komisi II",
      "Komisi III",
      "Komisi IV",
      "Sekretaris DPRD (Sekwan)",
      "Bagian Umum & Keuangan",
      "Bagian Persidangan & Perundang-undangan",
      "Bagian Humas & Protokol"
    ],
    STATUS_OPTIONS: ["Menunggu", "Diterima", "Dijadwalkan", "Selesai"]
  };

  function getLocalDateParts(dateObj) {
    const d = dateObj || new Date();
    const yyyy = String(d.getFullYear());
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return { yyyy, mm, dd, yyyymmdd: `${yyyy}${mm}${dd}`, isoDate: `${yyyy}-${mm}-${dd}` };
  }

  function createDemoSvgDataUrl(title, sender, dateStr) {
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="700" height="900" viewBox="0 0 700 900">
        <rect width="700" height="900" fill="#ffffff"/>
        <rect x="28" y="28" width="644" height="844" fill="none" stroke="#cbd5e1" stroke-width="2"/>
        <text x="350" y="90" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#1e3a8a">SURAT PERMOHONAN RESMI</text>
        <text x="350" y="120" text-anchor="middle" font-family="Arial, sans-serif" font-size="15" fill="#475569">${sender}</text>
        <line x1="65" y1="145" x2="635" y2="145" stroke="#1e3a8a" stroke-width="3"/>
        <text x="65" y="195" font-family="Arial, sans-serif" font-size="14" fill="#0f172a">Tanggal: ${dateStr}</text>
        <text x="65" y="225" font-family="Arial, sans-serif" font-size="14" fill="#0f172a">Perihal: ${title}</text>
        <text x="65" y="275" font-family="Arial, sans-serif" font-size="14" fill="#0f172a">Kepada Yth. Pimpinan / Sekretariat DPRD Kota Cirebon</text>
        <text x="65" y="300" font-family="Arial, sans-serif" font-size="14" fill="#0f172a">di Jl. Siliwangi No. 109, Kota Cirebon</text>
        <rect x="65" y="340" width="570" height="14" rx="4" fill="#e2e8f0"/>
        <rect x="65" y="368" width="530" height="14" rx="4" fill="#e2e8f0"/>
        <rect x="65" y="396" width="550" height="14" rx="4" fill="#e2e8f0"/>
        <rect x="65" y="424" width="420" height="14" rx="4" fill="#e2e8f0"/>
        <rect x="65" y="470" width="570" height="14" rx="4" fill="#e2e8f0"/>
        <rect x="65" y="498" width="490" height="14" rx="4" fill="#e2e8f0"/>
        <text x="450" y="650" font-family="Arial, sans-serif" font-size="14" fill="#0f172a">Hormat Kami,</text>
        <text x="450" y="730" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="#1e3a8a">${sender}</text>
        <text x="350" y="835" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" fill="#94a3b8">Lampiran Demo Lokal SI-TAMU DPRD Kota Cirebon</text>
      </svg>
    `.trim();
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function buildSeedData() {
    const today = new Date();
    const todayParts = getLocalDateParts(today);

    const twoDaysAgoDate = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000);
    const twoDaysAgoParts = getLocalDateParts(twoDaysAgoDate);

    return [
      {
        id: "seed-1",
        id_kunjungan: `TM-${todayParts.yyyymmdd}-001`,
        jenis_kunjungan: "Audiensi / Penyampaian Aspirasi",
        nama_lengkap: "Raden Bagus Hendra Wijaya",
        asal_instansi: "Paguyuban Perajin Batik Trusmi & Pelestari Budaya Cirebon",
        no_wa: "081234567890",
        tujuan: "Komisi IV",
        jumlah_peserta: 12,
        keperluan: "Penyampaian aspirasi penguatan sentra ekonomi kreatif Batik Mega Mendung dan pelestarian cagar budaya Kota Cirebon.",
        status_kunjungan: "Menunggu",
        surat_nama_file: `TM-${todayParts.yyyymmdd}-001_paguyuban-perajin-batik-trusmi.svg`,
        surat_url: createDemoSvgDataUrl(
          "Permohonan Audiensi Pelestarian Batik Mega Mendung",
          "Paguyuban Perajin Batik Trusmi",
          todayParts.isoDate
        ),
        surat_mime: "image/svg+xml",
        tanggal_kunjungan: todayParts.isoDate,
        created_at: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 8, 30, 0).toISOString()
      },
      {
        id: "seed-2",
        id_kunjungan: `TM-${todayParts.yyyymmdd}-002`,
        jenis_kunjungan: "Kunjungan Kerja (Kunker)",
        nama_lengkap: "Dra. Siti Aminah, M.Si.",
        asal_instansi: "Sekretariat DPRD Kabupaten Indramayu",
        no_wa: "082198765432",
        tujuan: "Bagian Persidangan & Perundang-undangan",
        jumlah_peserta: 8,
        keperluan: "Studi tiru tata kelola digitalisasi risalah rapat paripurna dan layanan informasi publik di Setwan Kota Cirebon.",
        status_kunjungan: "Dijadwalkan",
        surat_nama_file: `TM-${todayParts.yyyymmdd}-002_sekretariat-dprd-kabupaten-indramayu.svg`,
        surat_url: createDemoSvgDataUrl(
          "Surat Tugas Kunjungan Kerja Studi Tiru",
          "Sekretariat DPRD Kabupaten Indramayu",
          todayParts.isoDate
        ),
        surat_mime: "image/svg+xml",
        tanggal_kunjungan: todayParts.isoDate,
        created_at: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 15, 0).toISOString()
      },
      {
        id: "seed-3",
        id_kunjungan: `TM-${twoDaysAgoParts.yyyymmdd}-001`,
        jenis_kunjungan: "Tamu Umum",
        nama_lengkap: "Budi Santoso",
        asal_instansi: "Warga Kecamatan Kejaksan, Kota Cirebon",
        no_wa: "085211223344",
        tujuan: "Bagian Humas & Protokol",
        jumlah_peserta: 1,
        keperluan: "Konsultasi jadwal rapat dengar pendapat terbuka dan permohonan informasi agenda reses daerah pemilihan.",
        status_kunjungan: "Selesai",
        surat_nama_file: "",
        surat_url: "",
        surat_mime: "",
        tanggal_kunjungan: twoDaysAgoParts.isoDate,
        created_at: new Date(twoDaysAgoDate.getFullYear(), twoDaysAgoDate.getMonth(), twoDaysAgoDate.getDate(), 10, 45, 0).toISOString()
      }
    ];
  }

  // ---------------------------------------------------------------------------
  // Mode & koneksi API
  // ---------------------------------------------------------------------------
  function isFallbackMode() {
    return !(SI_TAMU_CONFIG.API_BASE_URL && SI_TAMU_CONFIG.API_BASE_URL.trim() !== "");
  }

  function getAdminToken() {
    try {
      return global.sessionStorage.getItem(SI_TAMU_CONFIG.ADMIN_TOKEN_KEY) || "";
    } catch (err) {
      return "";
    }
  }

  function setAdminToken(token) {
    try {
      if (token) {
        global.sessionStorage.setItem(SI_TAMU_CONFIG.ADMIN_TOKEN_KEY, token);
      } else {
        global.sessionStorage.removeItem(SI_TAMU_CONFIG.ADMIN_TOKEN_KEY);
      }
    } catch (err) {
      // sessionStorage tidak tersedia (mis. mode privat) — abaikan.
    }
  }

  async function apiFetch(path, options) {
    const opts = options || {};
    const headers = Object.assign({}, opts.headers || {});

    const token = getAdminToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const resp = await fetch(SI_TAMU_CONFIG.API_BASE_URL.trim() + path, {
      method: opts.method || "GET",
      headers,
      body: opts.body
    });

    let payload = null;
    try {
      payload = await resp.json();
    } catch (err) {
      payload = null;
    }

    if (!resp.ok) {
      const message =
        (payload && payload.error) ||
        `Permintaan ke server gagal (HTTP ${resp.status}).`;
      const error = new Error(message);
      error.status = resp.status;
      throw error;
    }

    return payload;
  }

  async function apiFetchBlob(path) {
    const headers = {};
    const token = getAdminToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const resp = await fetch(SI_TAMU_CONFIG.API_BASE_URL.trim() + path, { headers });
    if (!resp.ok) {
      let payload = null;
      try {
        payload = await resp.json();
      } catch (err) {
        payload = null;
      }
      throw new Error(
        (payload && payload.error) || `Unduhan file gagal (HTTP ${resp.status}).`
      );
    }
    return resp.blob();
  }

  // ---------------------------------------------------------------------------
  // Fallback Mode: penyimpanan localStorage
  // ---------------------------------------------------------------------------
  function readLocalRecords() {
    const raw = global.localStorage.getItem(SI_TAMU_CONFIG.LOCAL_STORAGE_KEY);
    if (!raw) {
      const seeded = buildSeedData();
      global.localStorage.setItem(SI_TAMU_CONFIG.LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      const seeded = buildSeedData();
      global.localStorage.setItem(SI_TAMU_CONFIG.LOCAL_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
  }

  function writeLocalRecords(records) {
    global.localStorage.setItem(SI_TAMU_CONFIG.LOCAL_STORAGE_KEY, JSON.stringify(records));
  }

  // ---------------------------------------------------------------------------
  // Utilitas file
  // ---------------------------------------------------------------------------
  function slugify(text) {
    return String(text || "tamu")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 50) || "tamu";
  }

  function getFileExtension(filename) {
    const parts = String(filename || "").split(".");
    return parts.length > 1 ? parts.pop().toLowerCase() : "";
  }

  function validateFile(file) {
    if (!file) return { valid: true };
    const ext = getFileExtension(file.name);
    const mimeOk = !file.type || SI_TAMU_CONFIG.ALLOWED_MIME_TYPES.includes(file.type);
    const extOk = SI_TAMU_CONFIG.ALLOWED_EXTENSIONS.includes(ext);

    if (!extOk || !mimeOk) {
      return {
        valid: false,
        message: "Format file harus berupa PDF, JPG, JPEG, atau PNG."
      };
    }

    if (file.size > SI_TAMU_CONFIG.MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        message: "Ukuran file maksimal adalah 5 MB."
      };
    }

    return { valid: true, ext };
  }

  function buildRenamedFileName(visitId, instansi, originalFilename) {
    const ext = getFileExtension(originalFilename) || "pdf";
    const slug = slugify(instansi);
    return `${visitId}_${slug}.${ext}`;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Gagal membaca file lampiran."));
      reader.readAsDataURL(file);
    });
  }

  function computeNextVisitId(records, dateObj) {
    const { yyyymmdd } = getLocalDateParts(dateObj || new Date());
    const prefix = `TM-${yyyymmdd}-`;
    let maxSeq = 0;

    (records || []).forEach((item) => {
      const code = String(item.id_kunjungan || "");
      if (code.startsWith(prefix)) {
        const seqPart = parseInt(code.slice(prefix.length), 10);
        if (!Number.isNaN(seqPart) && seqPart > maxSeq) {
          maxSeq = seqPart;
        }
      }
    });

    return `${prefix}${String(maxSeq + 1).padStart(3, "0")}`;
  }

  // ---------------------------------------------------------------------------
  // Operasi data (API / Fallback)
  // ---------------------------------------------------------------------------
  async function getAllGuests() {
    if (isFallbackMode()) {
      const records = readLocalRecords();
      return records.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    const payload = await apiFetch("/visits");
    return (payload && payload.data) || [];
  }

  async function previewNextVisitId() {
    if (!isFallbackMode()) {
      const payload = await apiFetch("/visits/next-id");
      if (payload && payload.nextId) return payload.nextId;
      throw new Error("Server tidak mengembalikan nomor tiket berikutnya.");
    }
    const records = isFallbackMode() ? readLocalRecords() : [];
    return computeNextVisitId(records, new Date());
  }

  async function createGuest(payload, file) {
    const now = new Date();
    const { isoDate } = getLocalDateParts(now);

    if (file) {
      const validation = validateFile(file);
      if (!validation.valid) {
        throw new Error(validation.message);
      }
    }

    if (!isFallbackMode()) {
      const formData = new FormData();
      formData.append("jenis_kunjungan", payload.jenis_kunjungan);
      formData.append("nama_lengkap", payload.nama_lengkap);
      formData.append("asal_instansi", payload.asal_instansi);
      formData.append("no_wa", payload.no_wa);
      formData.append("tujuan", payload.tujuan);
      formData.append("jumlah_peserta", String(Number(payload.jumlah_peserta) || 1));
      formData.append("keperluan", payload.keperluan);
      if (file) {
        formData.append("surat_file", file, file.name);
      }

      const result = await apiFetch("/visits", {
        method: "POST",
        body: formData
      });
      return (result && result.data) || result;
    }

    // --- Fallback Mode (localStorage) ---
    const existingRecords = readLocalRecords();
    const visitId = computeNextVisitId(existingRecords, now);

    let suratNamaFile = "";
    let suratUrl = "";
    let suratMime = "";

    if (file) {
      suratNamaFile = buildRenamedFileName(visitId, payload.asal_instansi, file.name);
      suratMime = file.type || (suratNamaFile.endsWith(".pdf") ? "application/pdf" : "image/jpeg");
      suratUrl = await readFileAsDataUrl(file);
    }

    const recordToSave = {
      id_kunjungan: visitId,
      jenis_kunjungan: payload.jenis_kunjungan,
      nama_lengkap: payload.nama_lengkap.trim(),
      asal_instansi: payload.asal_instansi.trim(),
      no_wa: payload.no_wa.trim(),
      tujuan: payload.tujuan,
      jumlah_peserta: Number(payload.jumlah_peserta) || 1,
      keperluan: payload.keperluan.trim(),
      status_kunjungan: "Menunggu",
      surat_nama_file: suratNamaFile,
      surat_url: suratUrl,
      surat_mime: suratMime,
      tanggal_kunjungan: isoDate,
      created_at: now.toISOString()
    };

    const localRecord = Object.assign({ id: `local-${Date.now()}` }, recordToSave);
    const all = readLocalRecords();
    all.unshift(localRecord);
    writeLocalRecords(all);
    return localRecord;
  }

  async function updateGuestStatus(idKunjungan, newStatus) {
    if (!SI_TAMU_CONFIG.STATUS_OPTIONS.includes(newStatus)) {
      throw new Error("Status kunjungan tidak valid.");
    }

    if (!isFallbackMode()) {
      const result = await apiFetch(
        `/visits/${encodeURIComponent(idKunjungan)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus })
        }
      );
      return (result && result.data) || result;
    }

    const all = readLocalRecords();
    const idx = all.findIndex((item) => item.id_kunjungan === idKunjungan || item.id === idKunjungan);
    if (idx === -1) {
      throw new Error("Data kunjungan tidak ditemukan.");
    }
    all[idx].status_kunjungan = newStatus;
    writeLocalRecords(all);
    return all[idx];
  }

  // ---------------------------------------------------------------------------
  // Utilitas tampilan
  // ---------------------------------------------------------------------------
  function normalizeWhatsAppNumber(rawNumber) {
    let digits = String(rawNumber || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0")) {
      digits = "62" + digits.slice(1);
    } else if (digits.startsWith("8")) {
      digits = "62" + digits;
    }
    return digits;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDateIndo(dateStr) {
    if (!dateStr) return "-";
    const parts = String(dateStr).slice(0, 10).split("-");
    if (parts.length !== 3) return dateStr;
    const months = [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    const mIdx = parseInt(parts[1], 10) - 1;
    const monthName = months[mIdx] || parts[1];
    return `${parseInt(parts[2], 10)} ${monthName} ${parts[0]}`;
  }

  function renderModeBadge(elementId) {
    const el = document.getElementById(elementId);
    if (!el) return;
    if (isFallbackMode()) {
      el.classList.remove("cloud");
      el.innerHTML = '<span class="mode-dot"></span> Mode Lokal (Demo)';
      el.title = "Berjalan di Fallback Mode (localStorage). Isi API_BASE_URL di js/config.js untuk terhubung ke backend.";
    } else {
      el.classList.add("cloud");
      el.innerHTML = '<span class="mode-dot"></span> Terhubung Server API';
      el.title = "Terhubung ke REST API backend (Supabase).";
    }
  }

  global.SI_TAMU_CONFIG = SI_TAMU_CONFIG;
  global.SiTamuService = {
    isFallbackMode,
    getAdminToken,
    setAdminToken,
    apiFetch,
    apiFetchBlob,
    getAllGuests,
    previewNextVisitId,
    createGuest,
    updateGuestStatus,
    validateFile,
    buildRenamedFileName,
    normalizeWhatsAppNumber,
    escapeHtml,
    formatDateIndo,
    getLocalDateParts,
    renderModeBadge
  };
})(window);
