// Data contoh data master (SESI 10A): sektor + subkategori, jenis dokumen,
// dan kata kunci standar. Semua data di sini dapat dikelola lewat halaman
// administrasi; seed ini hanya dipakai saat localStorage kosong/diatur ulang.

export const SEKTOR_CONTOH = [
  {
    kunci: 'ekonomi',
    nama: 'Ekonomi',
    aktif: true,
    subkategori: [
      { kunci: 'umkm', nama: 'UMKM', aktif: true },
      { kunci: 'perdagangan', nama: 'Perdagangan', aktif: true },
      { kunci: 'investasi', nama: 'Investasi', aktif: true },
    ],
  },
  {
    kunci: 'pendidikan',
    nama: 'Pendidikan',
    aktif: true,
    subkategori: [
      { kunci: 'pendidikan-dasar', nama: 'Pendidikan Dasar', aktif: true },
      { kunci: 'pendidikan-menengah', nama: 'Pendidikan Menengah', aktif: true },
    ],
  },
  {
    kunci: 'kesehatan',
    nama: 'Kesehatan',
    aktif: true,
    subkategori: [
      { kunci: 'pelayanan-kesehatan', nama: 'Pelayanan Kesehatan', aktif: true },
      { kunci: 'kesehatan-masyarakat', nama: 'Kesehatan Masyarakat', aktif: true },
    ],
  },
  {
    kunci: 'infrastruktur',
    nama: 'Infrastruktur',
    aktif: true,
    subkategori: [
      { kunci: 'jalan', nama: 'Jalan', aktif: true },
      { kunci: 'jembatan', nama: 'Jembatan', aktif: true },
      { kunci: 'transportasi', nama: 'Transportasi', aktif: true },
    ],
  },
  {
    kunci: 'pertanian',
    nama: 'Pertanian',
    aktif: true,
    subkategori: [
      { kunci: 'tanaman-pangan', nama: 'Tanaman Pangan', aktif: true },
      { kunci: 'perkebunan', nama: 'Perkebunan', aktif: true },
      { kunci: 'peternakan', nama: 'Peternakan', aktif: true },
    ],
  },
  {
    kunci: 'lingkungan',
    nama: 'Lingkungan',
    aktif: true,
    subkategori: [
      { kunci: 'persampahan', nama: 'Persampahan', aktif: true },
      { kunci: 'kehutanan', nama: 'Kehutanan', aktif: true },
      { kunci: 'pencemaran', nama: 'Pencemaran', aktif: true },
    ],
  },
  {
    kunci: 'pemerintahan',
    nama: 'Pemerintahan',
    aktif: true,
    subkategori: [
      { kunci: 'pelayanan-publik', nama: 'Pelayanan Publik', aktif: true },
      { kunci: 'kelembagaan', nama: 'Kelembagaan', aktif: true },
    ],
  },
  {
    kunci: 'sosial',
    nama: 'Sosial',
    aktif: true,
    subkategori: [
      { kunci: 'kemiskinan', nama: 'Kemiskinan', aktif: true },
      { kunci: 'pemberdayaan-masyarakat', nama: 'Pemberdayaan Masyarakat', aktif: true },
    ],
  },
  {
    kunci: 'pariwisata',
    nama: 'Pariwisata',
    aktif: true,
    subkategori: [
      { kunci: 'destinasi', nama: 'Destinasi', aktif: true },
      { kunci: 'ekonomi-kreatif', nama: 'Ekonomi Kreatif', aktif: true },
    ],
  },
]

export const JENIS_DOKUMEN_CONTOH = [
  { kunci: 'penelitian', nama: 'Penelitian', keterangan: 'Kajian ilmiah dengan metode penelitian.', aktif: true },
  { kunci: 'kajian_teknis', nama: 'Kajian Teknis', keterangan: 'Kajian teknis untuk perencanaan atau desain.', aktif: true },
  { kunci: 'evaluasi', nama: 'Evaluasi', keterangan: 'Evaluasi program, kebijakan, atau kegiatan.', aktif: true },
  { kunci: 'studi_kelayakan', nama: 'Studi Kelayakan', keterangan: 'Penilaian kelayakan suatu rencana.', aktif: true },
  { kunci: 'survei', nama: 'Survei', keterangan: 'Pengumpulan data lapangan.', aktif: true },
  { kunci: 'rencana_induk', nama: 'Rencana Induk', keterangan: 'Dokumen perencanaan jangka panjang.', aktif: true },
  { kunci: 'rekomendasi_kebijakan', nama: 'Rekomendasi Kebijakan', keterangan: 'Usulan kebijakan berbasis kajian.', aktif: true },
]

export const KATA_KUNCI_CONTOH = [
  { id: 'kk-001', kata: 'UMKM', aktif: true },
  { id: 'kk-002', kata: 'digitalisasi', aktif: true },
  { id: 'kk-003', kata: 'air bersih', aktif: true },
  { id: 'kk-004', kata: 'infrastruktur', aktif: true },
  { id: 'kk-005', kata: 'stunting', aktif: true },
  { id: 'kk-006', kata: 'gizi', aktif: true },
  { id: 'kk-007', kata: 'sanitasi', aktif: true },
  { id: 'kk-008', kata: 'sampah', aktif: true },
  { id: 'kk-009', kata: 'pengelolaan', aktif: true },
  { id: 'kk-010', kata: 'pangan lokal', aktif: true },
  { id: 'kk-011', kata: 'survei', aktif: true },
  { id: 'kk-012', kata: 'kepuasan', aktif: true },
  { id: 'kk-013', kata: 'layanan publik', aktif: true },
  { id: 'kk-014', kata: 'wisata', aktif: true },
  { id: 'kk-015', kata: 'sungai', aktif: true },
  { id: 'kk-016', kata: 'bantuan sosial', aktif: true },
  { id: 'kk-017', kata: 'transportasi', aktif: true },
  { id: 'kk-018', kata: 'kualitas air', aktif: true },
  { id: 'kk-019', kata: 'ketahanan pangan', aktif: true },
  { id: 'kk-020', kata: 'ekonomi kreatif', aktif: true },
]
