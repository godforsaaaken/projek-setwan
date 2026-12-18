CREATE TABLE IF NOT EXISTS buku_tamu (
  id TEXT PRIMARY KEY,
  id_kunjungan TEXT NOT NULL UNIQUE,
  jenis_kunjungan TEXT NOT NULL,
  nama_lengkap TEXT NOT NULL,
  asal_instansi TEXT NOT NULL,
  no_wa TEXT NOT NULL,
  tujuan TEXT NOT NULL,
  jumlah_peserta INTEGER NOT NULL DEFAULT 1,
  keperluan TEXT NOT NULL,
  status_kunjungan TEXT NOT NULL DEFAULT 'Menunggu',
  surat_nama_file TEXT NOT NULL DEFAULT '',
  surat_mime TEXT NOT NULL DEFAULT '',
  surat_object_key TEXT NOT NULL DEFAULT '',
  tanggal_kunjungan TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_buku_tamu_tanggal
  ON buku_tamu (tanggal_kunjungan DESC);
CREATE INDEX IF NOT EXISTS idx_buku_tamu_status
  ON buku_tamu (status_kunjungan);

CREATE TABLE IF NOT EXISTS visit_sequences (
  visit_date TEXT PRIMARY KEY,
  last_number INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_sessions (
  token_hash TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_expiry
  ON auth_sessions (expires_at);
