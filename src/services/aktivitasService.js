// Lapisan service riwayat aktivitas (audit trail) memakai data contoh.

import { AKTIVITAS_CONTOH } from '../mocks/aktivitas.js'
import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { salin, tunda } from './pembantu.js'
import './penyimpananContoh.js'

function lengkapi(aktivitas) {
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === aktivitas.dokumenId)
  return {
    ...aktivitas,
    dokumen: dokumen
      ? { id: dokumen.id, kode: dokumen.kode, judul: dokumen.judul }
      : null,
    opd: dokumen?.opd ?? null,
  }
}

function urutTerbaru(daftar) {
  return daftar
    .slice()
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))
}

export async function aktivitasTerbaru({ batas = 8, opd = '' } = {}) {
  await tunda()
  return urutTerbaru(AKTIVITAS_CONTOH.map(lengkapi))
    .filter((aktivitas) => !opd || aktivitas.opd === opd)
    .slice(0, batas)
    .map((aktivitas) => salin(aktivitas))
}

export async function jumlahAktivitasHariIni() {
  await tunda()
  const hariIni = new Date().toDateString()
  return AKTIVITAS_CONTOH.filter(
    (aktivitas) => new Date(aktivitas.waktu).toDateString() === hariIni,
  ).length
}
