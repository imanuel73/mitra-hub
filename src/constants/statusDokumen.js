// Sumber tunggal status dokumen (spesifikasi bagian 6).
// Status verifikasi dan status publikasi dipisah.

export const STATUS_DOKUMEN = {
  draft: {
    label: 'Draft',
    keterangan: 'Dokumen sedang diisi OPD dan belum dikirim.',
    kelas: 'bg-slate-500/10 text-slate-700 ring-slate-500/20 dark:text-slate-300',
    titik: 'bg-slate-400',
  },
  menunggu_verifikasi: {
    label: 'Menunggu Verifikasi',
    keterangan: 'Dokumen dikirim dan menunggu pemeriksaan.',
    kelas: 'bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300',
    titik: 'bg-amber-500',
  },
  dalam_pemeriksaan: {
    label: 'Dalam Pemeriksaan',
    keterangan: 'Dokumen sedang diperiksa Balitbang.',
    kelas: 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-300',
    titik: 'bg-blue-500',
  },
  perlu_perbaikan: {
    label: 'Perlu Perbaikan',
    keterangan: 'Dokumen dikembalikan kepada OPD.',
    kelas: 'bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-300',
    titik: 'bg-red-500',
  },
  diajukan_kembali: {
    label: 'Diajukan Kembali',
    keterangan: 'OPD telah memperbaiki dan mengirim ulang dokumen.',
    kelas: 'bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:text-violet-300',
    titik: 'bg-violet-500',
  },
  menunggu_persetujuan: {
    label: 'Menunggu Persetujuan',
    keterangan: 'Pemeriksaan selesai, menunggu persetujuan publikasi.',
    kelas: 'bg-teal-500/10 text-teal-700 ring-teal-500/20 dark:text-teal-300',
    titik: 'bg-teal-500',
  },
  terverifikasi: {
    label: 'Terverifikasi',
    keterangan: 'Dokumen lolos pemeriksaan.',
    kelas: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    titik: 'bg-emerald-500',
  },
  dipublikasikan: {
    label: 'Dipublikasikan',
    keterangan: 'Dokumen tersedia di repository sesuai hak akses.',
    kelas: 'bg-emerald-700/10 text-emerald-800 ring-emerald-700/20 dark:text-emerald-300',
    titik: 'bg-emerald-700',
  },
  belum_dipublikasikan: {
    label: 'Belum Dipublikasikan',
    keterangan: 'Dokumen belum ditayangkan di repository publik.',
    kelas: 'bg-neutral-500/10 text-neutral-600 ring-neutral-500/20 dark:text-neutral-300',
    titik: 'bg-neutral-400',
  },
  ditolak: {
    label: 'Ditolak',
    keterangan: 'Pengajuan tidak dapat diterima dengan alasan tercatat.',
    kelas: 'bg-red-700/10 text-red-800 ring-red-700/20 dark:text-red-300',
    titik: 'bg-red-700',
  },
  diarsipkan: {
    label: 'Diarsipkan',
    keterangan: 'Dokumen tidak lagi ditampilkan sebagai dokumen aktif.',
    kelas: 'bg-neutral-600/10 text-neutral-600 ring-neutral-600/20 dark:text-neutral-400',
    titik: 'bg-neutral-500',
  },
}

// Urutan status dalam alur kerja (spesifikasi bagian 9).
export const STATUS_VERIFIKASI = [
  'draft',
  'menunggu_verifikasi',
  'dalam_pemeriksaan',
  'perlu_perbaikan',
  'diajukan_kembali',
  'menunggu_persetujuan',
  'terverifikasi',
  'ditolak',
  'diarsipkan',
]

// Status dokumen yang masuk antrean kerja Verifikasi Dokumen Admin.
export const STATUS_ANTREAN_PEMERIKSAAN = [
  'menunggu_verifikasi',
  'dalam_pemeriksaan',
  'diajukan_kembali',
]

// Status dokumen yang sedang berada dalam antrean pemeriksaan.
export const STATUS_ANTREAN_VERIFIKASI = [
  'menunggu_verifikasi',
  'dalam_pemeriksaan',
  'diajukan_kembali',
  'menunggu_persetujuan',
]

export const STATUS_PUBLIKASI = [
  'belum_dipublikasikan',
  'dipublikasikan',
  'diarsipkan',
]

export const DAFTAR_STATUS = Object.entries(STATUS_DOKUMEN).map(
  ([kunci, status]) => ({ kunci, ...status }),
)

export function ambilStatus(kunci) {
  return STATUS_DOKUMEN[kunci] ?? null
}
