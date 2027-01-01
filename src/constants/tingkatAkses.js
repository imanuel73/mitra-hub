// Tingkat akses dokumen (spesifikasi bagian 5.5).

export const TINGKAT_AKSES = [
  {
    kunci: 'publik',
    nama: 'Publik',
    keterangan: 'Dapat dilihat semua pengguna. Unduhan mengikuti izin.',
    kelas: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    titik: 'bg-emerald-500',
  },
  {
    kunci: 'internal_opd',
    nama: 'Internal OPD',
    keterangan: 'Hanya pengguna internal yang berwenang.',
    kelas: 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-300',
    titik: 'bg-blue-500',
  },
  {
    kunci: 'terbatas',
    nama: 'Terbatas',
    keterangan: 'Hanya pengguna atau kelompok yang diberi izin.',
    kelas: 'bg-rose-500/10 text-rose-700 ring-rose-500/20 dark:text-rose-300',
    titik: 'bg-rose-500',
  },
  {
    kunci: 'metadata_publik_file_terbatas',
    nama: 'Metadata Publik, File Terbatas',
    keterangan: 'Metadata dapat ditemukan, file lengkap memerlukan izin.',
    kelas: 'bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300',
    titik: 'bg-amber-500',
  },
]

export function ambilTingkatAkses(kunci) {
  return TINGKAT_AKSES.find((akses) => akses.kunci === kunci) ?? null
}
