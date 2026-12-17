// Jenis dokumen kajian (spesifikasi bagian 7).
// Data hidup dari src/mocks/masterData.js dan dikelola lewat halaman admin
// Jenis Dokumen. Jangan menambah daftar tetap di komponen.

import { JENIS_DOKUMEN_CONTOH } from '../mocks/masterData.js'

export const JENIS_DOKUMEN = JENIS_DOKUMEN_CONTOH

export function ambilJenisDokumen(kunci) {
  return JENIS_DOKUMEN.find((jenis) => jenis.kunci === kunci) ?? null
}

// Pilihan untuk form baru: hanya jenis yang aktif.
export function daftarJenisAktif() {
  return JENIS_DOKUMEN.filter((jenis) => jenis.aktif !== false)
}
