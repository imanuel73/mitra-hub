// Lapisan service pengguna (SESI 4), memakai data contoh.

import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { salin, tunda } from './pembantu.js'

function lengkapi(pengguna) {
  const opd = OPD_CONTOH.find((item) => item.kunci === pengguna.opd)
  return {
    ...pengguna,
    opdNama: opd?.nama ?? null,
  }
}

export async function daftarPengguna({ peran = '', aktif } = {}) {
  await tunda()
  const daftar = PENGGUNA_TAMBAHAN.filter(
    (pengguna) =>
      (!peran || pengguna.peran === peran) &&
      (aktif === undefined || pengguna.aktif === aktif),
  ).map(lengkapi)
  return salin(daftar)
}

export async function statistikPengguna() {
  await tunda()
  const aktif = PENGGUNA_TAMBAHAN.filter((pengguna) => pengguna.aktif).length
  return { total: PENGGUNA_TAMBAHAN.length, aktif }
}
