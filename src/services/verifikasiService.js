// Lapisan service pemeriksaan dokumen (SESI 6-7).
// Memakai data contoh; ganti dengan panggilan HTTP saat backend tersedia.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { CHECKLIST_CONTOH } from '../mocks/checklist.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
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
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import {
  cariPenggunaMaster,
  getNamaOpd,
  getNamaPengguna,
} from './dataMaster.js'
import {
  STATUS_ANTREAN_PEMERIKSAAN,
  ambilStatus,
} from '../constants/statusDokumen.js'
import { ambilJenisDokumen } from '../constants/jenisDokumen.js'
import { ambilSektor, daftarSektorAktif } from '../constants/sektor.js'
import { AMBANG_VERIFIKASI_HARI } from '../constants/ambangWaktu.js'
import { pastikanAdminAlur } from './penjagaAdmin.js'
import {
  catatNotifikasi,
  penerimaAdmin,
  penerimaOpd,
  penerimaPengguna,
  penerimaVerifikator,
  ringkasTeks,
} from './notifikasiService.js'
import { PERAN_MASTER } from '../constants/peran.js'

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

  // Penolakan (ditolak) dapat terjadi lewat lapisan status, jadi notifikasi
  // dikirim di sini agar OPD pemilik dokumen tetap mendapat pemberitahuan.
  if (statusBaru === 'ditolak') {
    const ringkasan = ringkasTeks(
      dokumen.catatanVerifikasi ?? keterangan ?? '',
      140,
    )
    catatNotifikasi({
      penerima: penerimaOpd(dokumen.opd),
      jenis: 'dokumen_ditolak',
      judul: 'Dokumen ditolak',
      pesan: ringkasan
        ? `Dokumen ${dokumen.kode} ditolak. Alasan: ${ringkasan}`
        : `Dokumen ${dokumen.kode} ditolak.`,
      tautan: `/opd/dokumen/${dokumen.id}`,
      aktorId,
    })
  }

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

  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_diperiksa',
    judul: 'Dokumen mulai diperiksa',
    pesan: `Dokumen ${dokumen.kode} mulai diperiksa oleh Verifikator.`,
    tautan: `/opd/dokumen/${dokumen.id}`,
    aktorId,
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

  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_perlu_perbaikan',
    judul: 'Dokumen perlu diperbaiki',
    pesan: `Dokumen ${dokumen.kode} perlu diperbaiki. Catatan: ${ringkasTeks(isi, 140)}`,
    tautan: `/opd/perlu-perbaikan/${dokumen.id}`,
    aktorId,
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

  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaAdmin(),
    jenis: 'dokumen_menunggu_persetujuan',
    judul: 'Dokumen menunggu persetujuan',
    pesan: `Dokumen ${dokumen.kode} dari ${getNamaOpd(dokumen.opd) ?? 'OPD'} menunggu persetujuan publikasi.`,
    tautan: `/balitbang/dokumen/${dokumen.id}`,
    aktorId,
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

  const opdNama = getNamaOpd(dokumen.opd) ?? 'OPD'
  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaAdmin(),
    jenis: 'dokumen_diajukan_kembali',
    judul: 'Dokumen diajukan kembali',
    pesan: `${opdNama} mengajukan kembali dokumen ${dokumen.kode} setelah perbaikan.`,
    tautan: `/balitbang/dokumen/${dokumen.id}`,
    aktorId,
  })
  const verifikatorId =
    dokumen.verifikatorId ??
    cariPenggunaMaster(dokumen.verifikator)?.email ??
    null
  catatNotifikasi({
    penerima: penerimaVerifikator(verifikatorId),
    jenis: 'dokumen_diajukan_kembali',
    judul: 'Dokumen yang Anda kembalikan telah diajukan kembali',
    pesan: `${opdNama} mengajukan kembali dokumen ${dokumen.kode} yang Anda kembalikan.`,
    tautan: `/verifikator/dokumen/${dokumen.id}`,
    aktorId,
  })
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_dikirim',
    judul: 'Dokumen berhasil diajukan kembali',
    pesan: `Dokumen ${dokumen.kode} berhasil diajukan kembali untuk verifikasi.`,
    tautan: `/opd/dokumen/${dokumen.id}`,
    aktorId,
  })

  return salin(dokumen)
}

/**
 * Admin Balitbang menugaskan verifikator untuk satu dokumen.
 * Penugasan dicatat di riwayat dokumen dan activity_logs.
 */
export async function tugaskanVerifikator(
  id,
  namaVerifikator,
  { aktor = 'Admin Balitbang', peran } = {},
) {
  await tunda()
  const peranAktor = peran ?? cariPenggunaMaster(aktor)?.peran ?? null
  if (peranAktor && !PERAN_MASTER.includes(peranAktor)) {
    throw new Error(
      'Hanya Admin Balitbang atau Super Admin yang dapat menugaskan verifikator.',
    )
  }
  const dokumen = cariDokumen(id)
  const nama = String(namaVerifikator ?? '').trim()
  if (!nama) throw new Error('Verifikator wajib dipilih.')

  const master = cariPenggunaMaster(nama)
  const namaTampil = master?.nama ?? nama
  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  dokumen.verifikator = namaTampil
  dokumen.verifikatorId = master?.email ?? null

  const riwayat = pastikanRiwayat(dokumen)
  const keterangan = `Menugaskan ${namaTampil} sebagai verifikator.`
  riwayat.unshift({
    id: `${dokumen.id}-tugaskan-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    waktu: new Date().toISOString(),
    aktor,
    aktorId,
    peran: peranAktor ?? 'admin_balitbang',
    aksi: 'tugaskan',
    keterangan,
    statusLama: dokumen.statusVerifikasi,
    statusBaru: dokumen.statusVerifikasi,
  })

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran: peranAktor ?? 'admin_balitbang',
    aksi: 'tugaskan',
    dokumenId: dokumen.id,
    keterangan,
  })
  catatNotifikasi({
    penerima: penerimaVerifikator(master?.email ?? null),
    jenis: 'dokumen_ditugaskan',
    judul: 'Dokumen ditugaskan kepada Anda',
    pesan: `Anda ditugaskan memeriksa dokumen ${dokumen.kode} dari ${getNamaOpd(dokumen.opd) ?? 'OPD'}.`,
    tautan: `/verifikator/dokumen/${dokumen.id}`,
    aktorId,
  })
  simpanDataContoh()

  return { ...salin(dokumen), verifikator: namaTampil, verifikatorId: master?.email ?? null }
}

// ---------------------------------------------------------------------------
// Antrean kerja Verifikasi Dokumen (Admin Balitbang dan Super Admin)
// ---------------------------------------------------------------------------

function hitungLamaMenungguHari(dokumen) {
  const mulai = new Date(dokumen.tanggalDiajukan ?? dokumen.tanggalUnggah).getTime()
  if (Number.isNaN(mulai)) return 0
  return Math.max(0, Math.floor((Date.now() - mulai) / 86400000))
}

function lengkapiAntrean(dokumen) {
  const verifikatorId =
    dokumen.verifikatorId ?? cariPenggunaMaster(dokumen.verifikator)?.email ?? null
  const verifikator =
    getNamaPengguna(verifikatorId ?? dokumen.verifikator) ??
    dokumen.verifikator ??
    null
  const lamaMenungguHari = hitungLamaMenungguHari(dokumen)
  return {
    ...dokumen,
    opdNama: getNamaOpd(dokumen.opd) ?? 'OPD tidak dikenal',
    sektorNama: ambilSektor(dokumen.sektor)?.nama ?? '—',
    jenisNama: ambilJenisDokumen(dokumen.jenis)?.nama ?? '—',
    tanggalPengajuan: dokumen.tanggalDiajukan ?? dokumen.tanggalUnggah,
    verifikatorId,
    verifikator,
    belumDitugaskan: !verifikator,
    lamaMenungguHari,
    melewatiAmbang: lamaMenungguHari > AMBANG_VERIFIKASI_HARI,
  }
}

function cocokCariAntrean(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.kode,
    dokumen.opdNama,
    dokumen.sektorNama,
    dokumen.jenisNama,
    dokumen.verifikator,
    ...(dokumen.kataKunci ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

/**
 * Daftar antrean Verifikasi Dokumen: Menunggu Verifikasi, Dalam Pemeriksaan,
 * dan Diajukan Kembali. Hanya Admin Balitbang dan Super Admin.
 */
export async function daftarAntreanVerifikasi({
  pengguna,
  cari = '',
  opd = '',
  tahun = '',
  sektor = '',
  verifikator = '',
  status = '',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Verifikasi Dokumen')
  const kueri = keHurufKecil(cari)
  const masterVerifikator = verifikator ? cariPenggunaMaster(verifikator) : null
  const statusDipilih = status
    ? STATUS_ANTREAN_PEMERIKSAAN.includes(status)
      ? [status]
      : []
    : STATUS_ANTREAN_PEMERIKSAAN

  const hasil = DOKUMEN_CONTOH.filter(
    (dokumen) => statusDipilih.includes(dokumen.statusVerifikasi),
  )
    .map(lengkapiAntrean)
    .filter(
      (dokumen) =>
        cocokCariAntrean(dokumen, kueri) &&
        (!opd || dokumen.opd === opd) &&
        (!tahun || String(dokumen.tahun) === String(tahun)) &&
        (!sektor || dokumen.sektor === sektor) &&
        (!verifikator ||
          dokumen.verifikatorId === masterVerifikator?.email ||
          dokumen.verifikatorId === verifikator ||
          dokumen.verifikator === verifikator ||
          (masterVerifikator && dokumen.verifikator === masterVerifikator.nama)),
    )
    .sort((a, b) => b.lamaMenungguHari - a.lamaMenungguHari)

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Ringkasan kartu antrean Verifikasi Dokumen (seluruh antrean, tanpa filter).
 */
export async function ringkasanAntreanVerifikasi({ pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Verifikasi Dokumen')
  const antrean = DOKUMEN_CONTOH.filter((dokumen) =>
    STATUS_ANTREAN_PEMERIKSAAN.includes(dokumen.statusVerifikasi),
  ).map(lengkapiAntrean)
  return {
    total: antrean.length,
    belumDitugaskan: antrean.filter((dokumen) => dokumen.belumDitugaskan).length,
    dalamPemeriksaan: antrean.filter(
      (dokumen) => dokumen.statusVerifikasi === 'dalam_pemeriksaan',
    ).length,
    diajukanKembali: antrean.filter(
      (dokumen) => dokumen.statusVerifikasi === 'diajukan_kembali',
    ).length,
    melewatiAmbang: antrean.filter((dokumen) => dokumen.melewatiAmbang).length,
  }
}

/**
 * Pilihan filter antrean Verifikasi Dokumen dari data yang tersedia.
 */
export async function opsiAntreanVerifikasi({ pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Verifikasi Dokumen')
  const antrean = DOKUMEN_CONTOH.filter((dokumen) =>
    STATUS_ANTREAN_PEMERIKSAAN.includes(dokumen.statusVerifikasi),
  )
  const verifikator = PENGGUNA_TAMBAHAN.filter(
    (item) => item.peran === 'verifikator' && item.aktif !== false,
  )
    .map((item) => ({ nilai: item.email, label: item.nama }))
    .sort((a, b) => a.label.localeCompare(b.label, 'id'))

  return {
    opd: OPD_CONTOH.filter((item) => item.aktif !== false)
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    tahun: [...new Set(antrean.map((dokumen) => dokumen.tahun))]
      .sort((a, b) => b - a)
      .map((nilai) => ({ nilai: String(nilai), label: String(nilai) })),
    sektor: daftarSektorAktif()
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    verifikator,
    status: STATUS_ANTREAN_PEMERIKSAAN.map((kunci) => ({
      nilai: kunci,
      label: ambilStatus(kunci)?.label ?? kunci,
    })),
  }
}
