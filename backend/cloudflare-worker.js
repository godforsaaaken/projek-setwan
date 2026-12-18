const STATUS_OPTIONS = ["Menunggu", "Diterima", "Dijadwalkan", "Selesai"];
const VISIT_TYPES = [
  "Tamu Umum",
  "Kunjungan Kerja (Kunker)",
  "Audiensi / Penyampaian Aspirasi"
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "jpg", "jpeg", "png"];

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function error(message, status) {
  return json({ error: message }, status);
}

function jakartaDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function visitId(date, sequence) {
  return `TM-${date.replaceAll("-", "")}-${String(sequence).padStart(3, "0")}`;
}

function publicRecord(record) {
  const { surat_object_key: objectKey, ...fields } = record;
  return {
    ...fields,
    surat_url: objectKey
      ? `/api/files/${encodeURIComponent(fields.id_kunjungan)}`
      : ""
  };
}

function getBearerToken(request) {
  const header = request.headers.get("Authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
}

async function getAdminSession(request, env) {
  const token = getBearerToken(request);
  if (!token) return null;

  const tokenHash = await hashToken(token);
  return env.DB.prepare(
    "SELECT username, display_name FROM auth_sessions WHERE token_hash = ? AND expires_at > ?"
  )
    .bind(tokenHash, Math.floor(Date.now() / 1000))
    .first();
}

async function requireAdmin(request, env) {
  const session = await getAdminSession(request, env);
  return session || error("Sesi tidak valid atau telah berakhir. Silakan login kembali.", 401);
}

function constantTimeEqual(left, right) {
  const a = new TextEncoder().encode(left);
  const b = new TextEncoder().encode(right);
  let difference = a.length ^ b.length;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    difference |= (a[index] || 0) ^ (b[index] || 0);
  }
  return difference === 0;
}

async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

async function readBoundedBody(request) {
  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (declaredLength > MAX_REQUEST_SIZE) {
    throw new Error("Ukuran file maksimal adalah 5 MB.");
  }

  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_REQUEST_SIZE) {
      await reader.cancel();
      throw new Error("Ukuran file maksimal adalah 5 MB.");
    }
    chunks.push(value);
  }

  const result = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

function fileTypeFromSignature(bytes) {
  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { extension: "pdf", mime: "application/pdf" };
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { extension: "jpg", mime: "image/jpeg" };
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { extension: "png", mime: "image/png" };
  }
  return null;
}

async function handleLogin(request, env) {
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD) {
    return error("Autentikasi admin belum dikonfigurasi untuk deployment ini.", 503);
  }

  const body = await readJson(request);
  const username = String((body && body.username) || "").trim();
  const password = String((body && body.password) || "");
  if (!username || !password) {
    return error("Nama pengguna dan kata sandi wajib diisi.", 400);
  }
  if (
    !constantTimeEqual(username.toLowerCase(), env.ADMIN_USERNAME.trim().toLowerCase()) ||
    !constantTimeEqual(password, env.ADMIN_PASSWORD)
  ) {
    return error("Nama pengguna atau kata sandi admin salah.", 401);
  }

  const tokenBytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(tokenBytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  const expiresAt = Math.floor(Date.now() / 1000) + 12 * 60 * 60;
  await env.DB.prepare(
    "INSERT INTO auth_sessions (token_hash, username, display_name, expires_at) VALUES (?, ?, ?, ?)"
  )
    .bind(
      await hashToken(token),
      env.ADMIN_USERNAME.trim(),
      env.ADMIN_DISPLAY_NAME || "Admin Humas & Protokol",
      expiresAt
    )
    .run();

  await env.DB.prepare("DELETE FROM auth_sessions WHERE expires_at <= ?")
    .bind(Math.floor(Date.now() / 1000))
    .run();

  return json({
    token,
    user: {
      username: env.ADMIN_USERNAME.trim(),
      displayName: env.ADMIN_DISPLAY_NAME || "Admin Humas & Protokol"
    }
  });
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (path === "/api/health" && method === "GET") {
    return json({
      ok: true,
      mode: "cloudflare",
      instansi: "Sekretariat DPRD Kota Cirebon",
      time: new Date().toISOString()
    });
  }

  if (path === "/api/auth/login" && method === "POST") {
    return handleLogin(request, env);
  }

  if (path === "/api/auth/session" && method === "GET") {
    const session = await requireAdmin(request, env);
    if (session instanceof Response) return session;
    return json({
      authenticated: true,
      username: session.username,
      displayName: session.display_name
    });
  }

  if (path === "/api/auth/logout" && method === "POST") {
    const session = await requireAdmin(request, env);
    if (session instanceof Response) return session;
    await env.DB.prepare("DELETE FROM auth_sessions WHERE token_hash = ?")
      .bind(await hashToken(getBearerToken(request)))
      .run();
    return json({ ok: true });
  }

  if (path === "/api/auth/change-password" && method === "POST") {
    const session = await requireAdmin(request, env);
    if (session instanceof Response) return session;
    return error(
      "Kata sandi admin dikelola sebagai Cloudflare secret. Jalankan `wrangler secret put ADMIN_PASSWORD` untuk menggantinya.",
      409
    );
  }

  if (path === "/api/visits/next-id" && method === "GET") {
    const date = jakartaDate();
    const sequence = await env.DB.prepare(
      "SELECT last_number FROM visit_sequences WHERE visit_date = ?"
    )
      .bind(date)
      .first();
    return json({ nextId: visitId(date, (sequence?.last_number || 0) + 1) });
  }

  if (path === "/api/visits" && method === "GET") {
    const session = await requireAdmin(request, env);
    if (session instanceof Response) return session;
    const { results } = await env.DB.prepare(
      "SELECT id, id_kunjungan, jenis_kunjungan, nama_lengkap, asal_instansi, no_wa, tujuan, jumlah_peserta, keperluan, status_kunjungan, surat_nama_file, surat_mime, surat_object_key, tanggal_kunjungan, created_at FROM buku_tamu ORDER BY created_at DESC"
    ).all();
    return json({ data: results.map(publicRecord) });
  }

  if (path === "/api/visits" && method === "POST") {
    const bytes = await readBoundedBody(request);
    let form;
    try {
      form = await new Request(request.url, {
        method: "POST",
        headers: request.headers,
        body: bytes
      }).formData();
    } catch {
      return error("Data formulir tidak valid.", 400);
    }

    const field = (name) => String(form.get(name) || "").trim();
    const type = field("jenis_kunjungan");
    const name = field("nama_lengkap");
    const origin = field("asal_instansi");
    const whatsapp = field("no_wa");
    const destination = field("tujuan");
    const purpose = field("keperluan");
    const participants = Number(field("jumlah_peserta")) || 1;
    const file = form.get("surat_file");

    if (!VISIT_TYPES.includes(type)) return error("Jenis kunjungan tidak valid.", 400);
    if (!name) return error("Nama lengkap wajib diisi.", 400);
    if (!origin) return error("Asal instansi / komunitas / masyarakat wajib diisi.", 400);
    if (!/^\d{9,15}$/.test(whatsapp)) {
      return error("Nomor WhatsApp wajib diisi dengan format angka yang valid (9–15 digit).", 400);
    }
    if (!destination) return error("Tujuan Bagian / AKD wajib dipilih.", 400);
    if (!purpose) return error("Keperluan / topik aspirasi wajib diisi.", 400);
    if (!Number.isInteger(participants) || participants < 1 || participants > 500) {
      return error("Jumlah peserta harus antara 1 dan 500 orang.", 400);
    }

    const hasFile = file && typeof file !== "string" && typeof file.arrayBuffer === "function";
    const isAudiensi = type === "Audiensi / Penyampaian Aspirasi";
    if (isAudiensi && !hasFile) {
      return error("Surat permohonan/pengantar wajib diunggah untuk pengajuan Audiensi.", 400);
    }

    let fileBytes;
    let fileType;
    let originalName = "";
    if (hasFile) {
      if (file.size > MAX_FILE_SIZE) return error("Ukuran file maksimal adalah 5 MB.", 400);
      originalName = file.name || "";
      const extension = originalName.split(".").pop().toLowerCase();
      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        return error("Format file harus berupa PDF, JPG, JPEG, atau PNG.", 400);
      }
      fileBytes = new Uint8Array(await file.arrayBuffer());
      fileType = fileTypeFromSignature(fileBytes);
      if (
        !fileType ||
        (extension === "pdf" && fileType.extension !== "pdf") ||
        (["jpg", "jpeg"].includes(extension) && fileType.extension !== "jpg") ||
        (extension === "png" && fileType.extension !== "png")
      ) {
        return error("Isi file tidak sesuai dengan format PDF, JPG, JPEG, atau PNG.", 400);
      }
    }

    const date = jakartaDate();
    const allocation = await env.DB.prepare(
      "INSERT INTO visit_sequences (visit_date, last_number) VALUES (?, 1) ON CONFLICT(visit_date) DO UPDATE SET last_number = last_number + 1 RETURNING last_number"
    )
      .bind(date)
      .first();
    const ticketId = visitId(date, allocation.last_number);
    const extension = fileType?.extension || "";
    const safeOrigin = origin
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 50) || "tamu";
    const fileName = hasFile ? `${ticketId}_${safeOrigin}.${extension}` : "";
    const objectKey = hasFile ? `surat/${crypto.randomUUID()}.${extension}` : "";
    const now = new Date().toISOString();
    let uploaded = false;

    try {
      if (hasFile) {
        await env.FILES.put(objectKey, fileBytes, {
          httpMetadata: { contentType: fileType.mime }
        });
        uploaded = true;
      }

      const result = await env.DB.prepare(
        "INSERT INTO buku_tamu (id, id_kunjungan, jenis_kunjungan, nama_lengkap, asal_instansi, no_wa, tujuan, jumlah_peserta, keperluan, status_kunjungan, surat_nama_file, surat_mime, surat_object_key, tanggal_kunjungan, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Menunggu', ?, ?, ?, ?, ?) RETURNING id, id_kunjungan, jenis_kunjungan, nama_lengkap, asal_instansi, no_wa, tujuan, jumlah_peserta, keperluan, status_kunjungan, surat_nama_file, surat_mime, surat_object_key, tanggal_kunjungan, created_at"
      )
        .bind(
          crypto.randomUUID(),
          ticketId,
          type,
          name,
          origin,
          whatsapp,
          destination,
          type === "Tamu Umum" ? 1 : participants,
          purpose,
          fileName,
          fileType?.mime || "",
          objectKey,
          date,
          now
        )
        .first();
      return json({ data: publicRecord(result) }, 201);
    } catch (cause) {
      if (uploaded) {
        try {
          await env.FILES.delete(objectKey);
        } catch (cleanupError) {
          console.error("Failed to remove an orphaned R2 upload.", cleanupError);
        }
      }
      throw cause;
    }
  }

  const statusMatch = path.match(/^\/api\/visits\/([^/]+)\/status$/);
  if (statusMatch && method === "PATCH") {
    const session = await requireAdmin(request, env);
    if (session instanceof Response) return session;
    const body = await readJson(request);
    const status = String((body && body.status) || "").trim();
    if (!STATUS_OPTIONS.includes(status)) return error("Status kunjungan tidak valid.", 400);
    const ticketId = decodeURIComponent(statusMatch[1]);
    const update = await env.DB.prepare(
      "UPDATE buku_tamu SET status_kunjungan = ? WHERE id_kunjungan = ?"
    )
      .bind(status, ticketId)
      .run();
    if (update.meta.changes === 0) return error("Data kunjungan tidak ditemukan.", 404);
    const record = await env.DB.prepare(
      "SELECT id, id_kunjungan, jenis_kunjungan, nama_lengkap, asal_instansi, no_wa, tujuan, jumlah_peserta, keperluan, status_kunjungan, surat_nama_file, surat_mime, surat_object_key, tanggal_kunjungan, created_at FROM buku_tamu WHERE id_kunjungan = ?"
    )
      .bind(ticketId)
      .first();
    return json({ data: publicRecord(record) });
  }

  const fileMatch = path.match(/^\/api\/files\/([^/]+)$/);
  if (fileMatch && method === "GET") {
    const session = await requireAdmin(request, env);
    if (session instanceof Response) return session;
    const ticketId = decodeURIComponent(fileMatch[1]);
    const record = await env.DB.prepare(
      "SELECT surat_object_key, surat_nama_file, surat_mime FROM buku_tamu WHERE id_kunjungan = ?"
    )
      .bind(ticketId)
      .first();
    if (!record?.surat_object_key) return error("File tidak ditemukan.", 404);
    const object = await env.FILES.get(record.surat_object_key);
    if (!object) return error("File tidak ditemukan.", 404);
    const safeFileName = String(record.surat_nama_file || "lampiran")
      .replace(/[\r\n"]/g, "_")
      .replace(/[^\x20-\x7e]/g, "_");
    return new Response(object.body, {
      headers: {
        "Content-Type": record.surat_mime || "application/octet-stream",
        "Content-Disposition": `inline; filename="${safeFileName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store"
      }
    });
  }

  return error("Endpoint API tidak ditemukan.", 404);
}

export default {
  async fetch(request, env) {
    if (!new URL(request.url).pathname.startsWith("/api/")) {
      return env.ASSETS.fetch(request);
    }

    try {
      return await handleApi(request, env);
    } catch (cause) {
      if (cause instanceof Error && cause.message === "Ukuran file maksimal adalah 5 MB.") {
        return error(cause.message, 400);
      }
      console.error("Cloudflare API request failed.", cause);
      return error("Terjadi kesalahan saat memproses permintaan.", 500);
    }
  }
};
