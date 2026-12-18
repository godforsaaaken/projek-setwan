/**
 * SI-TAMU DPRD KOTA CIREBON - Logika Dashboard Admin (admin.html)
 */

(function () {
  "use strict";

  const svc = window.SiTamuService;
  const cfg = window.SI_TAMU_CONFIG;
  const auth = window.SiTamuAuth;

  const statToday = document.getElementById("statToday");
  const statTodayDate = document.getElementById("statTodayDate");
  const statWaiting = document.getElementById("statWaiting");
  const statAudiensi = document.getElementById("statAudiensi");
  const statMonth = document.getElementById("statMonth");
  const statMonthSub = document.getElementById("statMonthSub");
  const tableCountInfo = document.getElementById("tableCountInfo");

  const filterSearch = document.getElementById("filterSearch");
  const filterTujuan = document.getElementById("filterTujuan");
  const filterStatus = document.getElementById("filterStatus");
  const filterTanggal = document.getElementById("filterTanggal");
  const resetFilterBtn = document.getElementById("resetFilterBtn");
  const refreshBtn = document.getElementById("refreshBtn");
  const guestTableBody = document.getElementById("guestTableBody");

  const suratModal = document.getElementById("suratModal");
  const suratModalTitle = document.getElementById("suratModalTitle");
  const suratModalBody = document.getElementById("suratModalBody");
  const downloadSuratLink = document.getElementById("downloadSuratLink");

  const showQrBtn = document.getElementById("showQrBtn");
  const qrModal = document.getElementById("qrModal");
  const qrCanvasContainer = document.getElementById("qrCanvasContainer");
  const qrTargetText = document.getElementById("qrTargetText");
  const qrUrlInput = document.getElementById("qrUrlInput");
  const regenerateQrBtn = document.getElementById("regenerateQrBtn");
  const printQrPosterBtn = document.getElementById("printQrPosterBtn");

  const openChangePwdBtn = document.getElementById("openChangePwdBtn");
  const changePwdModal = document.getElementById("changePwdModal");
  const changePwdForm = document.getElementById("changePwdForm");
  const changePwdAlert = document.getElementById("changePwdAlert");

  const toastEl = document.getElementById("toast");

  let allRecords = [];
  let activePreviewObjectUrl = null;
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2800);
  }

  function populateTujuanFilter() {
    if (filterTujuan.options.length > 1) return;
    cfg.TUJUAN_OPTIONS.forEach((opt) => {
      const optionEl = document.createElement("option");
      optionEl.value = opt;
      optionEl.textContent = opt;
      filterTujuan.appendChild(optionEl);
    });
  }

  function getStatusBadgeClass(status) {
    switch (status) {
      case "Diterima":
        return "badge-diterima";
      case "Dijadwalkan":
        return "badge-dijadwalkan";
      case "Selesai":
        return "badge-selesai";
      default:
        return "badge-menunggu";
    }
  }

  function updateStats(records) {
    const todayParts = svc.getLocalDateParts(new Date());
    const todayIso = todayParts.isoDate;
    const currentMonthPrefix = `${todayParts.yyyy}-${todayParts.mm}`;

    const todayCount = records.filter(
      (r) => String(r.tanggal_kunjungan || "").slice(0, 10) === todayIso
    ).length;

    const waitingCount = records.filter(
      (r) => r.status_kunjungan === "Menunggu"
    ).length;

    const audiensiCount = records.filter(
      (r) => r.jenis_kunjungan === "Audiensi / Penyampaian Aspirasi"
    ).length;

    const monthRecords = records.filter((r) =>
      String(r.tanggal_kunjungan || "").startsWith(currentMonthPrefix)
    );
    const monthWithLetter = monthRecords.filter((r) => Boolean(r.surat_url)).length;

    statToday.textContent = String(todayCount);
    statTodayDate.textContent = svc.formatDateIndo(todayIso);
    statWaiting.textContent = String(waitingCount);
    statAudiensi.textContent = String(audiensiCount);
    statMonth.textContent = String(monthRecords.length);
    statMonthSub.textContent = `${monthWithLetter} dengan lampiran surat`;
  }

  function buildWhatsAppUrl(record) {
    const waDigits = svc.normalizeWhatsAppNumber(record.no_wa);
    if (!waDigits) return "#";

    const template = [
      `Yth. Bapak/Ibu *${record.nama_lengkap}* (${record.asal_instansi}),`,
      "",
      "Kami dari *Sekretariat DPRD Kota Cirebon (Bagian Humas & Protokol)* mengonfirmasi permohonan kunjungan Anda:",
      `• ID Tiket: *${record.id_kunjungan}*`,
      `• Jenis: ${record.jenis_kunjungan}`,
      `• Tujuan: ${record.tujuan}`,
      `• Status Saat Ini: *${record.status_kunjungan}*`,
      "",
      "Mohon kesediaannya untuk konfirmasi kehadiran / penjadwalan lebih lanjut. Terima kasih."
    ].join("\n");

    return `https://wa.me/${waDigits}?text=${encodeURIComponent(template)}`;
  }

  function getFilteredRecords() {
    const q = filterSearch.value.trim().toLowerCase();
    const tujuan = filterTujuan.value;
    const status = filterStatus.value;
    const tanggal = filterTanggal.value;

    return allRecords.filter((rec) => {
      if (q) {
        const hay = `${rec.nama_lengkap} ${rec.asal_instansi} ${rec.id_kunjungan}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (tujuan && rec.tujuan !== tujuan) return false;
      if (status && rec.status_kunjungan !== status) return false;
      if (tanggal && String(rec.tanggal_kunjungan || "").slice(0, 10) !== tanggal) {
        return false;
      }
      return true;
    });
  }

  function renderTable() {
    const filtered = getFilteredRecords();
    tableCountInfo.textContent = `Menampilkan ${filtered.length} dari ${allRecords.length} total data kunjungan.`;

    if (filtered.length === 0) {
      guestTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">
            Tidak ada data kunjungan yang sesuai dengan filter saat ini.
          </td>
        </tr>
      `;
      return;
    }

    guestTableBody.innerHTML = filtered
      .map((rec) => {
        const statusClass = getStatusBadgeClass(rec.status_kunjungan);
        const hasLetter = Boolean(rec.surat_url);
        const waUrl = buildWhatsAppUrl(rec);
        const pesertaInfo =
          Number(rec.jumlah_peserta) > 1
            ? `<div style="font-size:0.76rem;color:var(--text-muted);margin-top:0.2rem;">Peserta: ${svc.escapeHtml(rec.jumlah_peserta)} orang</div>`
            : "";

        const statusOptionsHtml = cfg.STATUS_OPTIONS.map(
          (st) =>
            `<option value="${svc.escapeHtml(st)}" ${
              st === rec.status_kunjungan ? "selected" : ""
            }>${svc.escapeHtml(st)}</option>`
        ).join("");

        return `
          <tr>
            <td data-label="ID Tiket &amp; Tanggal">
              <div class="ticket-code">${svc.escapeHtml(rec.id_kunjungan)}</div>
              <div style="font-size:0.76rem;color:var(--text-muted);margin-top:0.2rem;">
                ${svc.escapeHtml(svc.formatDateIndo(rec.tanggal_kunjungan))}
              </div>
            </td>
            <td data-label="Tamu &amp; Instansi">
              <div style="font-weight:700;color:var(--text-main);">${svc.escapeHtml(rec.nama_lengkap)}</div>
              <div style="font-size:0.8rem;color:var(--text-muted);">${svc.escapeHtml(rec.asal_instansi)}</div>
              <div style="font-size:0.76rem;color:var(--navy-800);margin-top:0.15rem;">WA: ${svc.escapeHtml(rec.no_wa)}</div>
            </td>
            <td data-label="Jenis &amp; Tujuan">
              <span class="badge badge-jenis">${svc.escapeHtml(rec.jenis_kunjungan)}</span>
              <div style="font-weight:600;margin-top:0.35rem;color:var(--navy-900);">${svc.escapeHtml(rec.tujuan)}</div>
              ${pesertaInfo}
            </td>
            <td data-label="Keperluan / Topik" style="max-width: 260px;">
              <div style="font-size:0.82rem;color:var(--text-main);">${svc.escapeHtml(rec.keperluan)}</div>
              ${
                hasLetter
                  ? `<div style="font-size:0.74rem;color:var(--text-light);margin-top:0.25rem;">Arsip: <code>${svc.escapeHtml(rec.surat_nama_file)}</code></div>`
                  : `<div style="font-size:0.74rem;color:var(--text-light);margin-top:0.25rem;">Tanpa lampiran surat</div>`
              }
            </td>
            <td data-label="Status Kunjungan">
              <span class="badge ${statusClass}" style="margin-bottom:0.35rem;">${svc.escapeHtml(rec.status_kunjungan)}</span>
              <div>
                <select class="status-select" data-ticket="${svc.escapeHtml(rec.id_kunjungan)}" aria-label="Ubah status ${svc.escapeHtml(rec.id_kunjungan)}">
                  ${statusOptionsHtml}
                </select>
              </div>
            </td>
            <td data-label="Aksi Petugas">
              <div class="action-stack">
                <div class="action-row">
                  ${
                    hasLetter
                      ? `<button type="button" class="btn btn-outline btn-sm btn-view-surat" data-ticket="${svc.escapeHtml(rec.id_kunjungan)}">Lihat Surat</button>`
                      : `<button type="button" class="btn btn-outline btn-sm" disabled>Tidak Ada Surat</button>`
                  }
                </div>
                <div class="action-row">
                  <a href="${svc.escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">
                    Hubungi WA
                  </a>
                </div>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  async function loadGuests() {
    try {
      allRecords = await svc.getAllGuests();
      updateStats(allRecords);
      renderTable();
    } catch (err) {
      guestTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state" style="color:#dc2626;">
            ${svc.escapeHtml(err.message || "Gagal memuat data kunjungan.")}
          </td>
        </tr>
      `;
    }
  }

  function revokeActivePreviewUrl() {
    if (activePreviewObjectUrl) {
      URL.revokeObjectURL(activePreviewObjectUrl);
      activePreviewObjectUrl = null;
    }
  }

  async function openSuratModal(ticketId) {
    const record = allRecords.find((r) => r.id_kunjungan === ticketId);
    if (!record || !record.surat_url) return;

    revokeActivePreviewUrl();
    suratModalTitle.textContent = `Lampiran Surat - ${record.id_kunjungan}`;
    downloadSuratLink.setAttribute("download", record.surat_nama_file || `${record.id_kunjungan}.pdf`);

    const isPdf =
      String(record.surat_mime).toLowerCase().includes("pdf") ||
      String(record.surat_nama_file).toLowerCase().endsWith(".pdf") ||
      String(record.surat_url).startsWith("data:application/pdf");

    suratModalBody.innerHTML = `<div class="empty-state">Memuat pratinjau dokumen...</div>`;
    suratModal.classList.add("open");

    try {
      let fileUrl = record.surat_url;
      if (!fileUrl.startsWith("data:")) {
        const blob = await svc.apiFetchBlob(fileUrl);
        activePreviewObjectUrl = URL.createObjectURL(blob);
        fileUrl = activePreviewObjectUrl;
      }
      downloadSuratLink.href = fileUrl;

      if (isPdf) {
        let frameSrc = fileUrl;
        if (frameSrc.startsWith("data:application/pdf")) {
          const response = await fetch(frameSrc);
          const blob = await response.blob();
          activePreviewObjectUrl = URL.createObjectURL(blob);
          frameSrc = activePreviewObjectUrl;
          downloadSuratLink.href = activePreviewObjectUrl;
        }
        suratModalBody.innerHTML = `
          <div style="margin-bottom:0.6rem;font-size:0.84rem;color:var(--text-muted);">
            Nama file arsip: <strong>${svc.escapeHtml(record.surat_nama_file)}</strong>
          </div>
          <iframe class="preview-frame" src="${svc.escapeHtml(frameSrc)}" title="Pratinjau Surat PDF"></iframe>
        `;
      } else {
        suratModalBody.innerHTML = `
          <div style="margin-bottom:0.6rem;font-size:0.84rem;color:var(--text-muted);">
            Nama file arsip: <strong>${svc.escapeHtml(record.surat_nama_file)}</strong>
          </div>
          <img class="preview-image" src="${svc.escapeHtml(fileUrl)}" alt="Lampiran surat ${svc.escapeHtml(record.nama_lengkap)}" />
        `;
      }
    } catch (err) {
      suratModalBody.innerHTML = `<div class="empty-state" style="color:#dc2626;">${svc.escapeHtml(err.message || "Gagal memuat lampiran.")}</div>`;
    }
  }

  function renderQrCode(targetUrl) {
    qrCanvasContainer.innerHTML = "";
    qrTargetText.textContent = targetUrl;

    if (typeof window.QRCode !== "function") {
      qrCanvasContainer.innerHTML =
        '<div style="color:#dc2626;font-size:0.85rem;">Library QRCode (CDN) belum termuat. Periksa koneksi internet Anda.</div>';
      return;
    }

    new window.QRCode(qrCanvasContainer, {
      text: targetUrl,
      width: 220,
      height: 220,
      colorDark: "#0c1e4a",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.H
    });
  }

  function openQrModal() {
    const defaultGuestUrl = new URL("index.html", window.location.href).href;
    qrUrlInput.value = defaultGuestUrl;
    renderQrCode(defaultGuestUrl);
    qrModal.classList.add("open");
  }

  function closeModalById(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove("open");
    if (modalId === "suratModal") {
      revokeActivePreviewUrl();
      suratModalBody.innerHTML = "";
    }
  }

  filterSearch.addEventListener("input", renderTable);
  filterTujuan.addEventListener("change", renderTable);
  filterStatus.addEventListener("change", renderTable);
  filterTanggal.addEventListener("change", renderTable);

  resetFilterBtn.addEventListener("click", () => {
    filterSearch.value = "";
    filterTujuan.value = "";
    filterStatus.value = "";
    filterTanggal.value = "";
    renderTable();
  });

  refreshBtn.addEventListener("click", async () => {
    await loadGuests();
    showToast("Data kunjungan diperbarui.");
  });

  guestTableBody.addEventListener("change", async (e) => {
    const selectEl = e.target.closest(".status-select");
    if (!selectEl) return;

    const ticketId = selectEl.getAttribute("data-ticket");
    const newStatus = selectEl.value;
    selectEl.disabled = true;

    try {
      await svc.updateGuestStatus(ticketId, newStatus);
      const target = allRecords.find((r) => r.id_kunjungan === ticketId);
      if (target) target.status_kunjungan = newStatus;
      updateStats(allRecords);
      renderTable();
      showToast(`Status ${ticketId} diubah menjadi "${newStatus}".`);
    } catch (err) {
      showToast(err.message || "Gagal memperbarui status.");
      await loadGuests();
    }
  });

  guestTableBody.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-view-surat");
    if (!btn) return;
    const ticketId = btn.getAttribute("data-ticket");
    openSuratModal(ticketId);
  });

  showQrBtn.addEventListener("click", openQrModal);
  regenerateQrBtn.addEventListener("click", () => {
    const val = qrUrlInput.value.trim();
    if (!val) return;
    renderQrCode(val);
    showToast("QR Code diperbarui.");
  });

  printQrPosterBtn.addEventListener("click", () => {
    document.body.classList.add("printing-qr");
    window.print();
    setTimeout(() => {
      document.body.classList.remove("printing-qr");
    }, 400);
  });

  window.addEventListener("afterprint", () => {
    document.body.classList.remove("printing-qr");
  });

  openChangePwdBtn.addEventListener("click", () => {
    changePwdForm.reset();
    changePwdAlert.classList.remove("visible");
    changePwdAlert.textContent = "";
    changePwdModal.classList.add("open");
  });

  changePwdForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    changePwdAlert.classList.remove("visible");
    const oldPwd = document.getElementById("oldPwdInput").value;
    const newPwd = document.getElementById("newPwdInput").value;
    const confirmPwd = document.getElementById("confirmPwdInput").value;

    if (newPwd !== confirmPwd) {
      changePwdAlert.textContent = "Konfirmasi kata sandi baru tidak cocok.";
      changePwdAlert.classList.add("visible");
      return;
    }

    const submitBtn = changePwdForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      await auth.changeLocalPassword(oldPwd, newPwd);
      closeModalById("changePwdModal");
      showToast("Kata sandi admin berhasil diperbarui.");
    } catch (err) {
      changePwdAlert.textContent = err.message || "Gagal mengubah kata sandi.";
      changePwdAlert.classList.add("visible");
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeModalById(btn.getAttribute("data-close-modal"));
    });
  });

  [suratModal, qrModal, changePwdModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModalById(modal.id);
      }
    });
  });

  // Jalankan pengecekan autentikasi sebelum memuat dashboard admin
  svc.renderModeBadge("modeBadge");
  auth.protectAdminPage({
    authGateId: "authGate",
    protectedId: "protectedContent",
    onAuthenticated: () => {
      const adminUserBadge = document.getElementById("adminUserBadge");
      if (adminUserBadge) adminUserBadge.style.display = "inline-flex";
      openChangePwdBtn.style.display = "inline-flex";
      populateTujuanFilter();
      loadGuests();
    }
  });
})();
