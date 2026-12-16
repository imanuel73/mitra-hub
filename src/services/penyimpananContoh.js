// Lapisan penyimpanan data contoh (HANYA UNTUK PENGEMBANGAN).
//
// Data contoh (dokumen, checklist, riwayat, catatan perbaikan, aktivitas)
// disimpan di localStorage agar perubahan bertahan saat halaman di-refresh
// atau saat pengguna keluar lalu masuk lagi. Saat aplikasi dibuka, data
// dimuat dari localStorage; jika kosong, data diisi dari seed di src/mocks.
//
// Ini akan diganti database backend. JANGAN pernah menyimpan kata sandi,
// token, atau data sensitif di localStorage. Sesi login tiruan disimpan
// terpisah oleh AuthContext tanpa kata sandi.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { AKTIVITAS_CONTOH } from '../mocks/aktivitas.js'
import {
  CATATAN_PERBAIKAN_TERSIMPAN,
  HASIL_CHECKLIST_TERSIMPAN,
  RIWAYAT_TERSIMPAN,
} from '../mocks/verifikasiDokumen.js'

export const KUNCI_PENYIMPANAN_CONTOH = 'mitra-hub-data-contoh'
const VERSI_DATA = 1

function salin(nilai) {
  return nilai == null ? nilai : JSON.parse(JSON.stringify(nilai))
}

// Salinan awal (seed) diambil sekali saat modul dimuat, sebelum data diubah.
const DATA_AWAL = {
  dokumen: salin(DOKUMEN_CONTOH),
  aktivitas: salin(AKTIVITAS_CONTOH),
  riwayat: {},
  checklist: {},
  catatanPerbaikan: {},
}

function penyimpananTersedia() {
  return typeof window !== 'undefined' && Boolean(window.localStorage)
}

function gantiIsiArray(tujuan, sumber) {
  tujuan.splice(0, tujuan.length, ...salin(sumber ?? []))
}

function gantiIsiObjek(tujuan, sumber) {
  Object.keys(tujuan).forEach((kunci) => delete tujuan[kunci])
  Object.assign(tujuan, salin(sumber ?? {}))
}

function bacaTersimpan() {
  if (!penyimpananTersedia()) return null
  try {
    const mentah = window.localStorage.getItem(KUNCI_PENYIMPANAN_CONTOH)
    if (!mentah) return null
    const data = JSON.parse(mentah)
    if (!data || data.versi !== VERSI_DATA || !data.data) return null
    const isi = data.data
    if (!Array.isArray(isi.dokumen) || !Array.isArray(isi.aktivitas)) return null
    return isi
  } catch {
    return null
  }
}

function muatDariPenyimpanan() {
  const isi = bacaTersimpan()
  if (!isi) return false
  gantiIsiArray(DOKUMEN_CONTOH, isi.dokumen)
  gantiIsiArray(AKTIVITAS_CONTOH, isi.aktivitas)
  gantiIsiObjek(RIWAYAT_TERSIMPAN, isi.riwayat)
  gantiIsiObjek(HASIL_CHECKLIST_TERSIMPAN, isi.checklist)
  gantiIsiObjek(CATATAN_PERBAIKAN_TERSIMPAN, isi.catatanPerbaikan)
  return true
}

/**
 * Menyimpan seluruh data contoh ke localStorage.
 * Panggil setelah setiap perubahan dokumen, checklist, riwayat, catatan,
 * atau aktivitas.
 */
export function simpanDataContoh() {
  if (!penyimpananTersedia()) return
  try {
    const paket = {
      versi: VERSI_DATA,
      data: {
        dokumen: DOKUMEN_CONTOH,
        aktivitas: AKTIVITAS_CONTOH,
        riwayat: RIWAYAT_TERSIMPAN,
        checklist: HASIL_CHECKLIST_TERSIMPAN,
        catatanPerbaikan: CATATAN_PERBAIKAN_TERSIMPAN,
      },
    }
    window.localStorage.setItem(KUNCI_PENYIMPANAN_CONTOH, JSON.stringify(paket))
  } catch {
    // Abaikan bila penyimpanan penuh atau tidak tersedia.
  }
}

/**
 * Mengembalikan seluruh data contoh ke kondisi awal (seed) dan menimpa
 * salinan di localStorage. Hanya untuk pengembangan/demo.
 */
export function aturUlangDataContoh() {
  gantiIsiArray(DOKUMEN_CONTOH, DATA_AWAL.dokumen)
  gantiIsiArray(AKTIVITAS_CONTOH, DATA_AWAL.aktivitas)
  gantiIsiObjek(RIWAYAT_TERSIMPAN, DATA_AWAL.riwayat)
  gantiIsiObjek(HASIL_CHECKLIST_TERSIMPAN, DATA_AWAL.checklist)
  gantiIsiObjek(CATATAN_PERBAIKAN_TERSIMPAN, DATA_AWAL.catatanPerbaikan)
  simpanDataContoh()
}

// Muat data tersimpan saat modul pertama kali dievaluasi. Bila belum ada,
// data seed di src/mocks tetap dipakai.
muatDariPenyimpanan()
