// Lapisan penyimpanan data contoh (HANYA UNTUK PENGEMBANGAN).
//
// Data contoh (dokumen, checklist, riwayat, catatan perbaikan, aktivitas,
// usulan kajian, sektor/subbidang, jenis dokumen, kata kunci standar, OPD,
// pengguna)
// disimpan di localStorage agar perubahan bertahan saat halaman di-refresh
// atau saat pengguna keluar lalu masuk lagi. Saat aplikasi dibuka, data
// dimuat dari localStorage; jika kosong, data diisi dari seed di src/mocks.
//
// Ini akan diganti database backend. JANGAN pernah menyimpan kata sandi
// asli, token, atau data sensitif di localStorage. Untuk tiruan pengembangan,
// data pengguna hanya menyimpan hash kata sandi dan salt per pengguna
// (bukan kata sandi asli). Sesi login tiruan disimpan terpisah oleh
// AuthContext tanpa kata sandi.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { AKTIVITAS_CONTOH } from '../mocks/aktivitas.js'
import {
  CATATAN_PERBAIKAN_TERSIMPAN,
  HASIL_CHECKLIST_TERSIMPAN,
  RIWAYAT_TERSIMPAN,
} from '../mocks/verifikasiDokumen.js'
import {
  JENIS_DOKUMEN_CONTOH,
  KATA_KUNCI_CONTOH,
  SEKTOR_CONTOH,
} from '../mocks/masterData.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { USULAN_CONTOH } from '../mocks/usulan.js'
import { NOTIFIKASI_CONTOH } from '../mocks/notifikasi.js'
import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
import { PENGATURAN_AWAL, PENGATURAN_CONTOH } from '../constants/pengaturan.js'
import { keHurufKecil } from './pembantu.js'

export const KUNCI_PENYIMPANAN_CONTOH = 'mitra-hub-data-contoh'
export const EVENT_DATA_BERUBAH = 'mitra-hub:data-berubah'
const VERSI_DATA = 2

function salin(nilai) {
  return nilai == null ? nilai : JSON.parse(JSON.stringify(nilai))
}

// Salinan awal (seed) diambil sekali saat modul dimuat, sebelum data diubah.
const DATA_AWAL = {
  dokumen: salin(DOKUMEN_CONTOH),
  aktivitas: salin(AKTIVITAS_CONTOH),
  usulan: salin(USULAN_CONTOH),
  notifikasi: salin(NOTIFIKASI_CONTOH),
  riwayat: {},
  checklist: {},
  catatanPerbaikan: {},
  sektor: salin(SEKTOR_CONTOH),
  jenisDokumen: salin(JENIS_DOKUMEN_CONTOH),
  kataKunci: salin(KATA_KUNCI_CONTOH),
  opd: salin(OPD_CONTOH),
  pengguna: salin(PENGGUNA_TAMBAHAN),
  pengaturan: salin(PENGATURAN_CONTOH),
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

// Migrasi salinan nama menjadi id (email pengguna) agar nama pada data lama
// tetap mengikuti data master saat ditampilkan.
function cariIdPengguna(namaAtauEmail) {
  const kunci = keHurufKecil(namaAtauEmail)
  if (!kunci) return null
  const cocok = PENGGUNA_TAMBAHAN.find(
    (pengguna) =>
      keHurufKecil(pengguna.email) === kunci ||
      keHurufKecil(pengguna.nama) === kunci,
  )
  return cocok?.email ?? null
}

function migrasiReferensiNama() {
  let berubah = false

  DOKUMEN_CONTOH.forEach((dokumen) => {
    if (!dokumen.pengunggahId && dokumen.pengunggah) {
      const id = cariIdPengguna(dokumen.pengunggah)
      if (id) {
        dokumen.pengunggahId = id
        berubah = true
      }
    }
    if (!dokumen.verifikatorId && dokumen.verifikator) {
      const id = cariIdPengguna(dokumen.verifikator)
      if (id) {
        dokumen.verifikatorId = id
        berubah = true
      }
    }
  })

  Object.values(RIWAYAT_TERSIMPAN).forEach((daftar) => {
    ;(daftar ?? []).forEach((entri) => {
      if (!entri.aktorId && entri.aktor) {
        const id = cariIdPengguna(entri.aktor)
        if (id) {
          entri.aktorId = id
          berubah = true
        }
      }
    })
  })

  Object.values(CATATAN_PERBAIKAN_TERSIMPAN).forEach((daftar) => {
    ;(daftar ?? []).forEach((catatan) => {
      if (!catatan.olehId && catatan.oleh) {
        const id = cariIdPengguna(catatan.oleh)
        if (id) {
          catatan.olehId = id
          berubah = true
        }
      }
    })
  })

  AKTIVITAS_CONTOH.forEach((aktivitas) => {
    if (!aktivitas.aktorId && aktivitas.aktor) {
      const id = cariIdPengguna(aktivitas.aktor)
      if (id) {
        aktivitas.aktorId = id
        berubah = true
      }
    }
  })

  return berubah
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
  // Data usulan berisi data pribadi pengusul dan metadata surat; backend asli
  // wajib menyimpannya aman dan membatasi akses ke Admin Balitbang, Super
  // Admin, dan pengusulnya. Data usulan format lama (sebelum field `usulan`
  // ada) diabaikan dan diganti seed agar bentuk datanya tetap konsisten.
  const usulanTersimpan =
    Array.isArray(isi.usulan) &&
    isi.usulan.every((item) => item && typeof item.usulan === 'string')
      ? isi.usulan
      : DATA_AWAL.usulan
  gantiIsiArray(USULAN_CONTOH, usulanTersimpan)
  gantiIsiArray(
    NOTIFIKASI_CONTOH,
    Array.isArray(isi.notifikasi) ? isi.notifikasi : [],
  )
  gantiIsiObjek(RIWAYAT_TERSIMPAN, isi.riwayat)
  gantiIsiObjek(HASIL_CHECKLIST_TERSIMPAN, isi.checklist)
  gantiIsiObjek(CATATAN_PERBAIKAN_TERSIMPAN, isi.catatanPerbaikan)
  gantiIsiArray(SEKTOR_CONTOH, isi.sektor ?? DATA_AWAL.sektor)
  gantiIsiArray(JENIS_DOKUMEN_CONTOH, isi.jenisDokumen ?? DATA_AWAL.jenisDokumen)
  gantiIsiArray(KATA_KUNCI_CONTOH, isi.kataKunci ?? DATA_AWAL.kataKunci)
  gantiIsiArray(OPD_CONTOH, isi.opd ?? DATA_AWAL.opd)
  gantiIsiArray(PENGGUNA_TAMBAHAN, isi.pengguna ?? DATA_AWAL.pengguna)
  gantiIsiObjek(
    PENGATURAN_CONTOH,
    isi.pengaturan
      ? { ...PENGATURAN_AWAL, ...isi.pengaturan }
      : DATA_AWAL.pengaturan,
  )
  return true
}

/**
 * Menyimpan seluruh data contoh ke localStorage.
 * Panggil setelah setiap perubahan dokumen, checklist, riwayat, catatan,
 * aktivitas, atau data master.
 */
export function simpanDataContoh({ beriTahu = true } = {}) {
  if (!penyimpananTersedia()) return
  try {
    const paket = {
      versi: VERSI_DATA,
      data: {
        dokumen: DOKUMEN_CONTOH,
        aktivitas: AKTIVITAS_CONTOH,
        usulan: USULAN_CONTOH,
        notifikasi: NOTIFIKASI_CONTOH,
        riwayat: RIWAYAT_TERSIMPAN,
        checklist: HASIL_CHECKLIST_TERSIMPAN,
        catatanPerbaikan: CATATAN_PERBAIKAN_TERSIMPAN,
        sektor: SEKTOR_CONTOH,
        jenisDokumen: JENIS_DOKUMEN_CONTOH,
        kataKunci: KATA_KUNCI_CONTOH,
        opd: OPD_CONTOH,
        pengguna: PENGGUNA_TAMBAHAN,
        pengaturan: PENGATURAN_CONTOH,
      },
    }
    window.localStorage.setItem(KUNCI_PENYIMPANAN_CONTOH, JSON.stringify(paket))
  } catch {
    // Abaikan bila penyimpanan penuh atau tidak tersedia.
    return
  }
  if (beriTahu) {
    window.dispatchEvent(new CustomEvent(EVENT_DATA_BERUBAH))
  }
}

/**
 * Memuat ulang seluruh data contoh dari localStorage ke array di memori.
 * Dipakai saat tab lain mengubah data master agar tampilan dan sesi ikut anyar.
 */
export function muatUlangDataContoh() {
  const berhasil = muatDariPenyimpanan()
  if (berhasil) migrasiReferensiNama()
  return berhasil
}

/**
 * Mengembalikan seluruh data contoh ke kondisi awal (seed) dan menimpa
 * salinan di localStorage. Hanya untuk pengembangan/demo.
 */
export function aturUlangDataContoh() {
  gantiIsiArray(DOKUMEN_CONTOH, DATA_AWAL.dokumen)
  gantiIsiArray(AKTIVITAS_CONTOH, DATA_AWAL.aktivitas)
  gantiIsiArray(USULAN_CONTOH, DATA_AWAL.usulan)
  gantiIsiArray(NOTIFIKASI_CONTOH, DATA_AWAL.notifikasi)
  gantiIsiObjek(RIWAYAT_TERSIMPAN, DATA_AWAL.riwayat)
  gantiIsiObjek(HASIL_CHECKLIST_TERSIMPAN, DATA_AWAL.checklist)
  gantiIsiObjek(CATATAN_PERBAIKAN_TERSIMPAN, DATA_AWAL.catatanPerbaikan)
  gantiIsiArray(SEKTOR_CONTOH, DATA_AWAL.sektor)
  gantiIsiArray(JENIS_DOKUMEN_CONTOH, DATA_AWAL.jenisDokumen)
  gantiIsiArray(KATA_KUNCI_CONTOH, DATA_AWAL.kataKunci)
  gantiIsiArray(OPD_CONTOH, DATA_AWAL.opd)
  gantiIsiArray(PENGGUNA_TAMBAHAN, DATA_AWAL.pengguna)
  gantiIsiObjek(PENGATURAN_CONTOH, DATA_AWAL.pengaturan)
  migrasiReferensiNama()
  simpanDataContoh()
}

// Muat data tersimpan saat modul pertama kali dievaluasi. Bila belum ada,
// data seed di src/mocks tetap dipakai. Setelah itu, lengkapi referensi id
// pada data lama dan simpan kembali bila berasal dari localStorage.
const BERHASIL_MUAT_AWAL = muatDariPenyimpanan()
const BERUBAH_MIGRASI = migrasiReferensiNama()
if (BERHASIL_MUAT_AWAL && BERUBAH_MIGRASI) {
  simpanDataContoh({ beriTahu: false })
}
