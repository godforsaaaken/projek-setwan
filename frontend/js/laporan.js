/**
 * SI-TAMU DPRD KOTA CIREBON - Logika Halaman Cetak Laporan (laporan.html)
 */

(function () {
  "use strict";

  const svc = window.SiTamuService;
  const auth = window.SiTamuAuth;

  const startDateInput = document.getElementById("startDate");
  const endDateInput = document.getElementById("endDate");
  const applyFilterBtn = document.getElementById("applyFilterBtn");
  const resetRangeBtn = document.getElementById("resetRangeBtn");
  const printReportBtn = document.getElementById("printReportBtn");

  const reportPeriodText = document.getElementById("reportPeriodText");
  const reportTableBody = document.getElementById("reportTableBody");
  const reportSummaryText = document.getElementById("reportSummaryText");
  const signatureDateText = document.getElementById("signatureDateText");

  let allRecords = [];

  function setDefaultMonthRange() {
    const today = new Date();
    const parts = svc.getLocalDateParts(today);
    startDateInput.value = `${parts.yyyy}-${parts.mm}-01`;
    endDateInput.value = parts.isoDate;
  }

  function renderReport() {
    const startVal = startDateInput.value;
    const endVal = endDateInput.value;

    const periodStart = startVal ? svc.formatDateIndo(startVal) : "Awal";
    const periodEnd = endVal ? svc.formatDateIndo(endVal) : "Sekarang";
    reportPeriodText.textContent = `Periode: ${periodStart} s.d. ${periodEnd}`;

    const todayParts = svc.getLocalDateParts(new Date());
    signatureDateText.textContent = `Kota Cirebon, ${svc.formatDateIndo(todayParts.isoDate)}`;

    const filtered = allRecords
      .filter((rec) => {
        const tgl = String(rec.tanggal_kunjungan || "").slice(0, 10);
        if (startVal && tgl < startVal) return false;
        if (endVal && tgl > endVal) return false;
        return true;
      })
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

    if (filtered.length === 0) {
      reportTableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 1.5rem; color: #475569;">
            Tidak terdapat data kunjungan pada rentang tanggal yang dipilih.
          </td>
        </tr>
      `;
      reportSummaryText.textContent = "Total kunjungan: 0 data.";
      return;
    }

    reportTableBody.innerHTML = filtered
      .map((rec, idx) => {
        const hasLetter = Boolean(rec.surat_url || rec.surat_nama_file);
        const lampiranStatus = hasLetter
          ? `Terlampir (${rec.surat_nama_file || "Arsip"})`
          : "Tidak Ada";

        const pesertaNote =
          Number(rec.jumlah_peserta) > 1
            ? ` (${rec.jumlah_peserta} org)`
            : "";

        return `
          <tr>
            <td style="text-align: center;">${idx + 1}</td>
            <td>${svc.escapeHtml(svc.formatDateIndo(rec.tanggal_kunjungan))}</td>
            <td style="font-family: ui-monospace, monospace; font-weight: 700;">${svc.escapeHtml(rec.id_kunjungan)}</td>
            <td>
              <strong>${svc.escapeHtml(rec.nama_lengkap)}</strong><br />
              <span>${svc.escapeHtml(rec.asal_instansi)}</span>
            </td>
            <td>
              <strong>${svc.escapeHtml(rec.tujuan)}</strong><br />
              <span style="font-size: 0.72rem; color: #475569;">${svc.escapeHtml(rec.jenis_kunjungan)}${svc.escapeHtml(pesertaNote)}</span>
            </td>
            <td>${svc.escapeHtml(rec.keperluan)}</td>
            <td>${svc.escapeHtml(lampiranStatus)}</td>
            <td><strong>${svc.escapeHtml(rec.status_kunjungan)}</strong></td>
          </tr>
        `;
      })
      .join("");

    const withLetterCount = filtered.filter((r) => Boolean(r.surat_url || r.surat_nama_file)).length;
    const audiensiCount = filtered.filter(
      (r) => r.jenis_kunjungan === "Audiensi / Penyampaian Aspirasi"
    ).length;

    reportSummaryText.textContent =
      `Ringkasan: Total ${filtered.length} kunjungan (${audiensiCount} pengajuan audiensi, ${withLetterCount} berlampiran surat permohonan/pengantar).`;
  }

  async function initReport() {
    setDefaultMonthRange();

    try {
      allRecords = await svc.getAllGuests();
      renderReport();
    } catch (err) {
      reportTableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; color: #dc2626; padding: 1.5rem;">
            ${svc.escapeHtml(err.message || "Gagal memuat data laporan.")}
          </td>
        </tr>
      `;
    }
  }

  applyFilterBtn.addEventListener("click", renderReport);
  startDateInput.addEventListener("change", renderReport);
  endDateInput.addEventListener("change", renderReport);

  resetRangeBtn.addEventListener("click", () => {
    setDefaultMonthRange();
    renderReport();
  });

  printReportBtn.addEventListener("click", () => {
    window.print();
  });

  svc.renderModeBadge("modeBadge");
  auth.protectAdminPage({
    authGateId: "authGate",
    protectedId: "protectedContent",
    onAuthenticated: () => {
      const adminUserBadge = document.getElementById("adminUserBadge");
      if (adminUserBadge) adminUserBadge.style.display = "inline-flex";
      initReport();
    }
  });
})();
