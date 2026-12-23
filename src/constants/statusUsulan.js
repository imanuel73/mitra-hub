// Sumber tunggal status dan asal Usulan Kajian (fitur terpisah dari alur
// dokumen). Jangan menulis daftar status/asal langsung di komponen.

export const STATUS_USULAN = {
  baru: {
    label: 'Baru',
    keterangan: 'Usulan masuk dan belum ditinjau.',
    kelas: 'bg-sky-500/10 text-sky-700 ring-sky-500/20 dark:text-sky-300',
    titik: 'bg-sky-500',
  },
  ditinjau: {
    label: 'Ditinjau',
    keterangan: 'Usulan sedang ditinjau Balitbang.',
    kelas: 'bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300',
    titik: 'bg-amber-500',
  },
  diteruskan: {
    label: 'Diteruskan ke OPD',
    keterangan: 'Usulan diteruskan kepada OPD tujuan untuk ditindaklanjuti.',
    kelas: 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:text-blue-300',
    titik: 'bg-blue-500',
  },
  diterima: {
    label: 'Diterima',
    keterangan: 'Usulan diterima untuk ditindaklanjuti Balitbang.',
    kelas: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300',
    titik: 'bg-emerald-500',
  },
  tidak_ditindaklanjuti: {
    label: 'Tidak Dapat Ditindaklanjuti',
    keterangan: 'Usulan tidak dapat ditindaklanjuti dengan alasan tercatat.',
    kelas: 'bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-300',
    titik: 'bg-red-500',
  },
}

export const URUTAN_STATUS_USULAN = [
  'baru',
  'ditinjau',
  'diteruskan',
  'diterima',
  'tidak_ditindaklanjuti',
]

export const DAFTAR_STATUS_USULAN = URUTAN_STATUS_USULAN.map((kunci) => ({
  kunci,
  ...STATUS_USULAN[kunci],
}))

// Asal pengusul usulan.
export const ASAL_USULAN = {
  tamu: 'Tamu',
  opd: 'Operator OPD',
}

export const DAFTAR_ASAL_USULAN = Object.entries(ASAL_USULAN).map(
  ([kunci, label]) => ({ kunci, label }),
)

export function ambilStatusUsulan(kunci) {
  return STATUS_USULAN[kunci] ?? null
}

export function labelStatusUsulan(kunci) {
  return STATUS_USULAN[kunci]?.label ?? kunci ?? '—'
}

export function labelAsalUsulan(kunci) {
  return ASAL_USULAN[kunci] ?? kunci ?? '—'
}
