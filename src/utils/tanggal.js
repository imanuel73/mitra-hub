// Pemformat tanggal Bahasa Indonesia.

const FORMAT_TANGGAL = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const FORMAT_WAKTU = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

const FORMAT_WAKTU_LENGKAP = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

export function formatTanggal(nilai) {
  if (!nilai) return '-'
  const tanggal = new Date(nilai)
  return Number.isNaN(tanggal.getTime()) ? '-' : FORMAT_TANGGAL.format(tanggal)
}

export function formatWaktu(nilai) {
  if (!nilai) return '-'
  const tanggal = new Date(nilai)
  return Number.isNaN(tanggal.getTime()) ? '-' : FORMAT_WAKTU.format(tanggal)
}

export function formatWaktuLengkap(nilai) {
  if (!nilai) return '-'
  const tanggal = new Date(nilai)
  return Number.isNaN(tanggal.getTime())
    ? '-'
    : FORMAT_WAKTU_LENGKAP.format(tanggal)
}

// "Baru saja", "3 jam lalu", "2 hari lalu", lalu tanggal penuh.
export function formatWaktuRelatif(nilai) {
  if (!nilai) return '-'
  const tanggal = new Date(nilai)
  if (Number.isNaN(tanggal.getTime())) return '-'

  const selisihMenit = Math.round((Date.now() - tanggal.getTime()) / 60000)
  if (selisihMenit < 1) return 'Baru saja'
  if (selisihMenit < 60) return `${selisihMenit} menit lalu`

  const selisihJam = Math.round(selisihMenit / 60)
  if (selisihJam < 24) return `${selisihJam} jam lalu`

  const selisihHari = Math.round(selisihJam / 24)
  if (selisihHari < 7) return `${selisihHari} hari lalu`

  return formatTanggal(tanggal)
}
