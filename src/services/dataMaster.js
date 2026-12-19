// Satu sumber kebenaran untuk nama OPD dan nama pengguna.
// Semua tampilan mengambil nama lewat fungsi di berkas ini berdasarkan
// id (kunci OPD untuk OPD, email untuk pengguna). Array data master dibaca
// langsung saat dipanggil sehingga nama terbaru selalu dipakai setelah
// perubahan atau setelah data dimuat ulang dari localStorage.
//
// Catatan: berkas ini sengaja tidak mengimpor penyimpananContoh agar tidak
// terjadi impor melingkar; penyimpananContoh yang memanggil fungsi di sini.

import { OPD_CONTOH } from '../mocks/opd.js'
import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
import { keHurufKecil } from './pembantu.js'

export function cariOpdMaster(id) {
  const kunci = keHurufKecil(id)
  if (!kunci) return null
  return (
    OPD_CONTOH.find((opd) => keHurufKecil(opd.kunci) === kunci) ??
    OPD_CONTOH.find((opd) => keHurufKecil(opd.nama) === kunci) ??
    null
  )
}

export function getNamaOpd(id) {
  if (id === null || id === undefined || id === '') return null
  return cariOpdMaster(id)?.nama ?? null
}

export function cariPenggunaMaster(id) {
  const kunci = keHurufKecil(id)
  if (!kunci) return null
  return (
    PENGGUNA_TAMBAHAN.find((pengguna) => keHurufKecil(pengguna.email) === kunci) ??
    PENGGUNA_TAMBAHAN.find((pengguna) => keHurufKecil(pengguna.nama) === kunci) ??
    null
  )
}

export function getNamaPengguna(id) {
  if (id === null || id === undefined || id === '') return null
  return cariPenggunaMaster(id)?.nama ?? null
}
