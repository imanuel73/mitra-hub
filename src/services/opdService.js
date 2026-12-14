// Lapisan service OPD (SESI 4), memakai data contoh.

import { OPD_CONTOH } from '../mocks/opd.js'
import { keHurufKecil, salin, tunda } from './pembantu.js'

export async function daftarOpd({ aktif } = {}) {
  await tunda()
  const daftar = OPD_CONTOH.filter(
    (opd) => aktif === undefined || opd.aktif === aktif,
  )
  return salin(daftar)
}

export async function detailOpd(kunci) {
  await tunda()
  const opd = OPD_CONTOH.find((item) => item.kunci === kunci)
  return opd ? salin(opd) : null
}

export async function cariOpdDariNama(nama) {
  await tunda()
  const kunci = keHurufKecil(nama)
  const opd = OPD_CONTOH.find((item) => keHurufKecil(item.nama) === kunci)
  return opd ? salin(opd) : null
}
