// Sektor dan subbidang kajian (spesifikasi bagian 5.4).
// Data hidup dari src/mocks/masterData.js dan dikelola lewat halaman admin
// Kategori dan Sektor. Jangan menambah daftar tetap di komponen.

import { SEKTOR_CONTOH } from '../mocks/masterData.js'

export const SEKTOR = SEKTOR_CONTOH

export function ambilSektor(kunci) {
  return SEKTOR.find((sektor) => sektor.kunci === kunci) ?? null
}

// Pilihan untuk form baru: hanya sektor yang aktif.
export function daftarSektorAktif() {
  return SEKTOR.filter((sektor) => sektor.aktif !== false)
}

export function subkategoriSektor(kunci, { hanyaAktif = false } = {}) {
  const sektor = ambilSektor(kunci)
  if (!sektor) return []
  const daftar = sektor.subkategori ?? []
  return hanyaAktif
    ? daftar.filter((item) => item.aktif !== false)
    : daftar
}
