// Lapisan service pemeriksaan dokumen (SESI 6-7).
// Memakai data contoh; ganti dengan panggilan HTTP saat backend tersedia.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { CHECKLIST_CONTOH } from '../mocks/checklist.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import {
  CATATAN_PERBAIKAN_TERSIMPAN,
  HASIL_CHECKLIST_TERSIMPAN,
  RIWAYAT_TERSIMPAN,
  catatanPerbaikanContoh,
  checklistKosong,
  hasilChecklistContoh,
  riwayatStatusContoh,
} from '../mocks/verifikasiDokumen.js'
import { salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { cariPenggunaMaster, getNamaPengguna } from './dataMaster.js'

// Status yang boleh masuk ke tahap pemeriksaan.
export const STATUS_BOLEH_MULAI = ['menunggu_verifikasi', 'diajukan_kembali']

function cariDokumen(id) {
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')
  return dokumen
}

function pastikanVerifikator(dokumen, aktor) {
  if (!aktor) {
    throw new Error('Nama verifikator tidak diketahui. Silakan masuk kembali.')
  }
  if (!dokumen.verifikator) {
    throw new Error('Dokumen ini belum ditugaskan kepada verifikator.')
  }
  if (dokumen.verifikator !== aktor) {
    throw new Error('Dokumen ini ditugaskan kepada verifikator lain.')
  }
}

function pastikanPemilikOpd(dokumen, opd) {
  if (!opd || dokumen.opd !== opd) {
    throw new Error('Anda hanya dapat mengubah dokumen milik OPD Anda sendiri.')
  }
}

function pastikanRiwayat(dokumen) {
  if (!RIWAYAT_TERSIMPAN[dokumen.id]) {
    RIWAYAT_TERSIMPAN[dokumen.id] = salin(riwayatStatusContoh(dokumen))
  }
  return RIWAYAT_TERSIMPAN[dokumen.id]
}

export function catatPerubahanStatus(
  dokumen,
  { statusBaru, aksi, aktor, peran, keterangan },
) {
  const riwayat = pastikanRiwayat(dokumen)
  const statusLama = dokumen.statusVerifikasi
  const waktu = new Date().toISOString()
  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  dokumen.statusVerifikasi = statusBaru

  riwayat.unshift({
    id: `${dokumen.id}-${aksi}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    waktu,
    aktor,
    aktorId,
    peran,
    aksi,
    keterangan,
    statusLama,
    statusBaru,
  })

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi,
    dokumenId: dokumen.id,
    keterangan,
  })
  simpanDataContoh()
}

function ringkasChecklist(butir) {
  const wajib = butir.filter((item) => item.wajib)
  const wajibLulus = wajib.filter((item) => item.hasil === 'lulus').length
  return {
    butir: salin(butir),
    wajibTotal: wajib.length,
    wajibLulus,
    semuaWajibLulus: wajib.length > 0 && wajibLulus === wajib.length,
    sudahDiperiksa: butir.some((item) => item.hasil !== null),
  }
}

function butirChecklistDokumen(dokumen) {
  return (
    HASIL_CHECKLIST_TERSIMPAN[dokumen.id] ?? hasilChecklistContoh(dokumen)
  )
}

/**
 * Riwayat status satu dokumen, terbaru lebih dulu.
 */
export async function riwayatStatusDokumen(id) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) return []
  const riwayat = RIWAYAT_TERSIMPAN[id] ?? riwayatStatusContoh(dokumen)
  return salin(riwayat).map((entri) => ({
    ...entri,
    aktor: getNamaPengguna(entri.aktorId ?? entri.aktor) ?? entri.aktor,
  }))
}

/**
 * Hasil checklist satu dokumen beserta ringkasan butir wajib.
 */
export async function checklistDokumen(id) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) return null
  return ringkasChecklist(butirChecklistDokumen(dokumen))
}

/**
 * Catatan perbaikan untuk satu dokumen, terbaru lebih dulu.
 */
export async function catatanPerbaikanDokumen(id) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) return []
  const mentah = CATATAN_PERBAIKAN_TERSIMPAN[id]
    ? salin(CATATAN_PERBAIKAN_TERSIMPAN[id])
    : salin(catatanPerbaikanContoh(dokumen))
  return mentah.map((catatan) => ({
    ...catatan,
    oleh: getNamaPengguna(catatan.olehId ?? catatan.oleh) ?? catatan.oleh,
  }))
}

/**
 * Menyimpan hasil checklist. Hanya verifikator yang ditugaskan dan hanya
 * saat dokumen berstatus Dalam Pemeriksaan.
 */
export async function simpanHasilChecklist(id, daftarButir, { aktor } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanVerifikator(dokumen, aktor)

  if (dokumen.statusVerifikasi !== 'dalam_pemeriksaan') {
    throw new Error('Checklist hanya dapat diisi saat status Dalam Pemeriksaan.')
  }
  if (!Array.isArray(daftarButir)) {
    throw new Error('Data checklist tidak valid.')
  }

  const masukan = new Map(
    daftarButir.map((butir) => [butir?.id, butir]),
  )
  const hasil = CHECKLIST_CONTOH.map((butir) => {
    const isian = masukan.get(butir.id)
    const nilai = isian?.hasil ?? null
    if (nilai !== null && !['lulus', 'gagal'].includes(nilai)) {
      throw new Error(`Hasil butir "${butir.nama}" tidak valid.`)
    }
    return {
      ...butir,
      hasil: nilai,
      catatan: String(isian?.catatan ?? '').trim().slice(0, 300),
    }
  })

  HASIL_CHECKLIST_TERSIMPAN[id] = hasil
  simpanDataContoh()
  return ringkasChecklist(hasil)
}

/**
 * Memulai pemeriksaan: Menunggu Verifikasi atau Diajukan Kembali menjadi
 * Dalam Pemeriksaan. Checklist dikosongkan agar diperiksa ulang.
 */
export async function mulaiPemeriksaan(id, { aktor } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanVerifikator(dokumen, aktor)

  if (!STATUS_BOLEH_MULAI.includes(dokumen.statusVerifikasi)) {
    throw new Error('Dokumen tidak dapat mulai diperiksa pada status sekarang.')
  }

  HASIL_CHECKLIST_TERSIMPAN[id] = checklistKosong()
  catatPerubahanStatus(dokumen, {
    statusBaru: 'dalam_pemeriksaan',
    aksi: 'mulai_periksa',
    aktor,
    peran: 'verifikator',
    keterangan: 'Memulai pemeriksaan dokumen.',
  })

  return salin(dokumen)
}

/**
 * Mengembalikan dokumen untuk perbaikan dengan catatan wajib.
 * Status menjadi Perlu Perbaikan.
 */
export async function kembalikanUntukPerbaikan(id, { aktor, catatan } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanVerifikator(dokumen, aktor)

  if (dokumen.statusVerifikasi !== 'dalam_pemeriksaan') {
    throw new Error(
      'Dokumen hanya dapat dikembalikan untuk perbaikan saat status Dalam Pemeriksaan.',
    )
  }

  const isi = String(catatan ?? '').trim()
  if (!isi) throw new Error('Catatan perbaikan wajib diisi.')

  const waktu = new Date().toISOString()
  const catatanBaru = {
    id: `${id}-revisi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dokumenId: id,
    oleh: aktor,
    olehId: cariPenggunaMaster(aktor)?.email ?? null,
    peran: 'verifikator',
    waktu,
    isi,
    status: 'terbuka',
    diselesaikanWaktu: null,
  }

  if (!CATATAN_PERBAIKAN_TERSIMPAN[id]) {
    CATATAN_PERBAIKAN_TERSIMPAN[id] = salin(catatanPerbaikanContoh(dokumen))
  }
  CATATAN_PERBAIKAN_TERSIMPAN[id].unshift(catatanBaru)
  dokumen.catatanVerifikasi = isi

  catatPerubahanStatus(dokumen, {
    statusBaru: 'perlu_perbaikan',
    aksi: 'minta_perbaikan',
    aktor,
    peran: 'verifikator',
    keterangan: `Mengembalikan dokumen untuk perbaikan. Catatan: ${isi}`,
  })

  return salin(dokumen)
}

// Nama lain untuk menambah catatan perbaikan sekaligus mengembalikan dokumen.
export const tambahCatatanPerbaikan = kembalikanUntukPerbaikan

/**
 * Merekomendasikan dokumen lolos ke tahap persetujuan.
 * Ditolak bila masih ada butir wajib yang belum lulus.
 */
export async function rekomendasikanLolos(id, { aktor } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanVerifikator(dokumen, aktor)

  if (dokumen.statusVerifikasi !== 'dalam_pemeriksaan') {
    throw new Error(
      'Rekomendasi lolos hanya dapat diberikan saat status Dalam Pemeriksaan.',
    )
  }

  const ringkasan = ringkasChecklist(butirChecklistDokumen(dokumen))
  if (!ringkasan.semuaWajibLulus) {
    throw new Error(
      'Semua butir wajib harus lulus sebelum dokumen direkomendasikan lolos.',
    )
  }

  dokumen.catatanVerifikasi =
    'Semua butir checklist wajib lulus. Direkomendasikan untuk persetujuan.'

  catatPerubahanStatus(dokumen, {
    statusBaru: 'menunggu_persetujuan',
    aksi: 'setujui',
    aktor,
    peran: 'verifikator',
    keterangan: 'Merekomendasikan dokumen untuk persetujuan publikasi.',
  })

  return salin(dokumen)
}

/**
 * OPD mengajukan kembali dokumen yang sudah diperbaiki.
 * Status menjadi Diajukan Kembali dan catatan perbaikan ditutup.
 */
export async function ajukanKembali(id, { aktor, opd } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanPemilikOpd(dokumen, opd)

  if (dokumen.statusVerifikasi !== 'perlu_perbaikan') {
    throw new Error(
      'Dokumen hanya dapat diajukan kembali setelah berstatus Perlu Perbaikan.',
    )
  }

  const waktu = new Date().toISOString()
  if (!CATATAN_PERBAIKAN_TERSIMPAN[id]) {
    CATATAN_PERBAIKAN_TERSIMPAN[id] = salin(catatanPerbaikanContoh(dokumen))
  }
  CATATAN_PERBAIKAN_TERSIMPAN[id].forEach((catatan) => {
    if (catatan.status === 'terbuka') {
      catatan.status = 'selesai'
      catatan.diselesaikanWaktu = waktu
    }
  })

  dokumen.tanggalDiajukan = waktu
  catatPerubahanStatus(dokumen, {
    statusBaru: 'diajukan_kembali',
    aksi: 'ajukan_kembali',
    aktor: aktor || 'Operator OPD',
    peran: 'opd',
    keterangan: 'Mengirim ulang dokumen setelah perbaikan.',
  })

  return salin(dokumen)
}

/**
 * Admin Balitbang menugaskan verifikator untuk satu dokumen.
 */
export async function tugaskanVerifikator(
  id,
  namaVerifikator,
  { aktor = 'Admin Balitbang' } = {},
) {
  await tunda()
  const dokumen = cariDokumen(id)
  const nama = String(namaVerifikator ?? '').trim()
  if (!nama) throw new Error('Verifikator wajib dipilih.')

  dokumen.verifikator = nama
  dokumen.verifikatorId = cariPenggunaMaster(nama)?.email ?? null
  catatAktivitasContoh({
    aktor,
    peran: 'admin_balitbang',
    aksi: 'tugaskan',
    dokumenId: dokumen.id,
    keterangan: `Menugaskan ${nama} sebagai verifikator.`,
  })
  simpanDataContoh()

  return salin(dokumen)
}
