-- ============================================================================
-- SI-TAMU DPRD - Skema Database & Storage Bucket Supabase (Opsional untuk Produksi)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.buku_tamu (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_kunjungan TEXT NOT NULL UNIQUE,
  jenis_kunjungan TEXT NOT NULL,
  nama_lengkap TEXT NOT NULL,
  asal_instansi TEXT NOT NULL,
  no_wa TEXT NOT NULL,
  tujuan TEXT NOT NULL,
  jumlah_peserta INTEGER NOT NULL DEFAULT 1,
  keperluan TEXT NOT NULL,
  status_kunjungan TEXT NOT NULL DEFAULT 'Menunggu',
  surat_nama_file TEXT DEFAULT '',
  surat_url TEXT DEFAULT '',
  surat_mime TEXT DEFAULT '',
  tanggal_kunjungan DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index untuk pencarian & filter dashboard admin
CREATE INDEX IF NOT EXISTS idx_buku_tamu_tanggal ON public.buku_tamu (tanggal_kunjungan DESC);
CREATE INDEX IF NOT EXISTS idx_buku_tamu_status ON public.buku_tamu (status_kunjungan);

-- ----------------------------------------------------------------------------
-- BUCKET STORAGE
-- Buat bucket bernama "arsip-surat" (Public) untuk pratinjau lampiran surat.
-- ----------------------------------------------------------------------------

-- ----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- Arsitektur terkini: seluruh akses basis data dilakukan oleh backend
-- (Node/Express) memakai SERVICE ROLE KEY, sehingga klien (browser) tidak
-- pernah menyentuh Supabase secara langsung. Kunci tabel dengan RLS tanpa
-- policy publik agar tidak ada akses langsung dari klien:
-- ----------------------------------------------------------------------------
ALTER TABLE public.buku_tamu ENABLE ROW LEVEL SECURITY;
-- Tanpa policy: hanya service role (backend) yang dapat membaca/menulis.
