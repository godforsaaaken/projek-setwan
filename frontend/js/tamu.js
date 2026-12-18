/**
 * SI-TAMU DPRD KOTA CIREBON - Logika Halaman Tamu (index.html)
 */

(function () {
  "use strict";

  const svc = window.SiTamuService;

  const form = document.getElementById("guestForm");
  const formSection = document.getElementById("formSection");
  const receiptSection = document.getElementById("receiptSection");
  const formAlert = document.getElementById("formAlert");
  const previewTicketBadge = document.getElementById("previewTicketBadge");

  const jenisRadios = document.querySelectorAll('input[name="jenis_kunjungan"]');
  const radioCards = document.querySelectorAll(".radio-card");
  const asalInstansiInput = document.getElementById("asalInstansi");
  const noWaInput = document.getElementById("noWa");
  const jumlahPesertaGroup = document.getElementById("jumlahPesertaGroup");
  const jumlahPesertaInput = document.getElementById("jumlahPeserta");
  const suratRequiredMark = document.getElementById("suratRequiredMark");
  const suratOptionalNote = document.getElementById("suratOptionalNote");
  const suratFileInput = document.getElementById("suratFile");
  const fileMetaPreview = document.getElementById("fileMetaPreview");
  const submitBtn = document.getElementById("submitBtn");

  const receiptTicketCode = document.getElementById("receiptTicketCode");
  const receiptDetails = document.getElementById("receiptDetails");
  const printReceiptBtn = document.getElementById("printReceiptBtn");
  const newGuestBtn = document.getElementById("newGuestBtn");

  let currentPreviewTicketId = "";

  function showAlert(message) {
    formAlert.textContent = message;
    formAlert.classList.add("visible");
    formAlert.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function clearAlert() {
    formAlert.textContent = "";
    formAlert.classList.remove("visible");
  }

  function getSelectedJenis() {
    const checked = document.querySelector('input[name="jenis_kunjungan"]:checked');
    return checked ? checked.value : "Tamu Umum";
  }

  function updateConditionalFields() {
    const jenis = getSelectedJenis();

    radioCards.forEach((card) => {
      const radio = card.querySelector('input[type="radio"]');
      card.classList.toggle("selected", Boolean(radio && radio.checked));
    });

    const needsParticipants =
      jenis === "Kunjungan Kerja (Kunker)" ||
      jenis === "Audiensi / Penyampaian Aspirasi";

    if (needsParticipants) {
      jumlahPesertaGroup.style.display = "flex";
      jumlahPesertaInput.required = true;
      if (!jumlahPesertaInput.value || Number(jumlahPesertaInput.value) < 1) {
        jumlahPesertaInput.value = "2";
      }
    } else {
      jumlahPesertaGroup.style.display = "none";
      jumlahPesertaInput.required = false;
      jumlahPesertaInput.value = "1";
    }

    const isAudiensi = jenis === "Audiensi / Penyampaian Aspirasi";
    suratRequiredMark.style.display = isAudiensi ? "inline" : "none";
    suratOptionalNote.textContent = isAudiensi
      ? "(Wajib dilampirkan untuk pengajuan Audiensi)"
      : "(Opsional untuk Tamu Umum/Kunker, wajib untuk Audiensi)";
  }

  function updateFilePreview() {
    const file = suratFileInput.files && suratFileInput.files[0];
    if (!file) {
      fileMetaPreview.classList.remove("visible");
      fileMetaPreview.innerHTML = "";
      return;
    }

    const validation = svc.validateFile(file);
    if (!validation.valid) {
      fileMetaPreview.classList.add("visible");
      fileMetaPreview.innerHTML = `<span style="color:#dc2626;font-weight:600;">${svc.escapeHtml(validation.message)}</span>`;
      return;
    }

    const instansiVal = asalInstansiInput.value.trim() || "instansi";
    const ticketId = currentPreviewTicketId || "TM-YYYYMMDD-001";
    const renamed = svc.buildRenamedFileName(ticketId, instansiVal, file.name);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);

    fileMetaPreview.classList.add("visible");
    fileMetaPreview.innerHTML = `
      <div><strong>File dipilih:</strong> ${svc.escapeHtml(file.name)} (${sizeMb} MB)</div>
      <div style="margin-top:0.2rem;"><strong>Nama arsip otomatis:</strong> <code>${svc.escapeHtml(renamed)}</code></div>
    `;
  }

  async function refreshPreviewTicket() {
    try {
      currentPreviewTicketId = await svc.previewNextVisitId();
      previewTicketBadge.textContent = `Tiket: ${currentPreviewTicketId}`;
      updateFilePreview();
    } catch (err) {
      currentPreviewTicketId = "";
      previewTicketBadge.textContent = "Tiket dibuat saat pengiriman";
      updateFilePreview();
      if (formSection.style.display !== "none") {
        showAlert(err.message || "Tidak dapat menghubungi server.");
      }
    }
  }

  function renderReceipt(record) {
    receiptTicketCode.textContent = record.id_kunjungan;
    const waktuFormatted = new Date(record.created_at).toLocaleString("id-ID", {
      dateStyle: "long",
      timeStyle: "short"
    });

    const rows = [
      ["ID Kunjungan", record.id_kunjungan],
      ["Waktu Registrasi", waktuFormatted],
      ["Jenis Kunjungan", record.jenis_kunjungan],
      ["Nama Lengkap", record.nama_lengkap],
      ["Asal Instansi / Masyarakat", record.asal_instansi],
      ["Nomor WhatsApp", record.no_wa],
      ["Tujuan Bagian / AKD", record.tujuan],
      ["Jumlah Peserta", `${record.jumlah_peserta} orang`],
      ["Keperluan / Aspirasi", record.keperluan],
      [
        "Lampiran Surat",
        record.surat_nama_file ? record.surat_nama_file : "Tidak ada lampiran"
      ],
      ["Status Verifikasi", record.status_kunjungan]
    ];

    receiptDetails.innerHTML = rows
      .map(
        ([label, val]) => `
        <div class="receipt-row">
          <span>${svc.escapeHtml(label)}</span>
          <strong>${svc.escapeHtml(val)}</strong>
        </div>
      `
      )
      .join("");

    formSection.style.display = "none";
    receiptSection.classList.add("visible");
    receiptSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  noWaInput.addEventListener("input", () => {
    noWaInput.value = noWaInput.value.replace(/\D/g, "");
  });

  jenisRadios.forEach((radio) => {
    radio.addEventListener("change", updateConditionalFields);
  });

  asalInstansiInput.addEventListener("input", updateFilePreview);
  suratFileInput.addEventListener("change", () => {
    clearAlert();
    updateFilePreview();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearAlert();

    const jenisKunjungan = getSelectedJenis();
    const namaLengkap = document.getElementById("namaLengkap").value.trim();
    const asalInstansi = asalInstansiInput.value.trim();
    const noWa = noWaInput.value.trim();
    const tujuan = document.getElementById("tujuan").value;
    const jumlahPeserta = Number(jumlahPesertaInput.value) || 1;
    const keperluan = document.getElementById("keperluan").value.trim();
    const file = suratFileInput.files && suratFileInput.files[0];

    if (!namaLengkap) {
      showAlert("Nama lengkap wajib diisi.");
      return;
    }
    if (!asalInstansi) {
      showAlert("Asal instansi / komunitas / masyarakat wajib diisi.");
      return;
    }
    if (!/^\d{9,15}$/.test(noWa)) {
      showAlert("Nomor WhatsApp wajib diisi dengan format angka yang valid (9–15 digit).");
      return;
    }
    if (!tujuan) {
      showAlert("Silakan pilih Tujuan Bagian / AKD.");
      return;
    }
    if (
      (jenisKunjungan === "Kunjungan Kerja (Kunker)" ||
        jenisKunjungan === "Audiensi / Penyampaian Aspirasi") &&
      jumlahPeserta < 1
    ) {
      showAlert("Jumlah peserta minimal 1 orang.");
      return;
    }
    if (!keperluan) {
      showAlert("Keperluan / topik aspirasi wajib diisi.");
      return;
    }
    if (jenisKunjungan === "Audiensi / Penyampaian Aspirasi" && !file) {
      showAlert("Surat permohonan/pengantar wajib diunggah untuk pengajuan Audiensi.");
      return;
    }

    if (file) {
      const fileValidation = svc.validateFile(file);
      if (!fileValidation.valid) {
        showAlert(fileValidation.message);
        return;
      }
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Menyimpan Registrasi...";

    try {
      const saved = await svc.createGuest(
        {
          jenis_kunjungan: jenisKunjungan,
          nama_lengkap: namaLengkap,
          asal_instansi: asalInstansi,
          no_wa: noWa,
          tujuan: tujuan,
          jumlah_peserta: jenisKunjungan === "Tamu Umum" ? 1 : jumlahPeserta,
          keperluan: keperluan
        },
        file || null
      );

      renderReceipt(saved);
      form.reset();
      updateConditionalFields();
      updateFilePreview();
      await refreshPreviewTicket();
    } catch (err) {
      showAlert(err.message || "Terjadi kesalahan saat menyimpan registrasi.");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Kirim Registrasi Kunjungan";
    }
  });

  printReceiptBtn.addEventListener("click", () => {
    window.print();
  });

  newGuestBtn.addEventListener("click", async () => {
    receiptSection.classList.remove("visible");
    formSection.style.display = "block";
    clearAlert();
    await refreshPreviewTicket();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  svc.renderModeBadge("modeBadge");
  updateConditionalFields();
  refreshPreviewTicket();
})();
