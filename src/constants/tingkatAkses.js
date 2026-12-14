// Tingkat akses dokumen (spesifikasi bagian 5.5).

export const TINGKAT_AKSES = [
  {
    kunci: 'publik',
    nama: 'Publik',
    keterangan: 'Dapat dilihat semua pengguna. Unduhan mengikuti izin.',
  },
  {
    kunci: 'internal_opd',
    nama: 'Internal OPD',
    keterangan: 'Hanya pengguna internal yang berwenang.',
  },
  {
    kunci: 'terbatas',
    nama: 'Terbatas',
    keterangan: 'Hanya pengguna atau kelompok yang diberi izin.',
  },
  {
    kunci: 'metadata_publik_file_terbatas',
    nama: 'Metadata Publik, File Terbatas',
    keterangan: 'Metadata dapat ditemukan, file lengkap memerlukan izin.',
  },
]

export function ambilTingkatAkses(kunci) {
  return TINGKAT_AKSES.find((akses) => akses.kunci === kunci) ?? null
}
