// Lapisan service persetujuan publikasi (SESI 8).
// Memisahkan persetujuan (status Terverifikasi) dan publikasi
// (status publikasi Dipublikasikan). Hanya Admin Balitbang yang berwenang.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { PERAN_PERSETUJUAN } from '../constants/peran.js'
import { salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { catatPerubahanStatus } from './verifikasiService.js'
import {
  CATATAN_PERBAIKAN_TERSIMPAN,
  catatanPerbaikanContoh,
} from '../mocks/verifikasiDokumen.js'

function cariDokumen(id) {
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')
  return dokumen
}

// Validasi peran di sini hanya untuk kenyamanan pengguna di front end.
// Backend asli wajib menegakkan aturan yang sama: hanya Admin Balitbang dan
// Super Admin yang boleh menyetujui/menolak/mempublikasikan dokumen, dan OPD
// tidak boleh menyetujui dokumen miliknya sendiri. Jangan andalkan validasi
// front end sebagai pengaman.
function pastikanBerwenang(dokumen, { aktor, peran, opd } = {}) {
  if (!aktor) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }

  if (peran === 'opd' && (opd === dokumen.opd || aktor === dokumen.pengunggah)) {
    throw new Error(
      'Operator OPD tidak dapat menyetujui atau menolak dokumen milik OPD sendiri.',
    )
  }

  if (!PERAN_PERSETUJUAN.includes(peran)) {
    throw new Error(
      'Hanya Admin Balitbang atau Super Admin yang dapat menyetujui atau menolak dokumen.',
    )
  }
}

/**
 * Admin Balitbang menyetujui publikasi dokumen yang sudah direkomendasikan
 * verifikator. Status verifikasi berubah menjadi Terverifikasi dan status
 * publikasi langsung menjadi Dipublikasikan agar dokumen segera tampil di
 * repository sesuai hak akses. Dokumen terverifikasi lama yang belum
 * dipublikasikan tetap dapat ditayangkan lewat publikasikanDokumen.
 */
export async function setujuiPublikasi(id, { aktor, peran, opd } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanBerwenang(dokumen, { aktor, peran, opd })

  if (dokumen.statusVerifikasi !== 'menunggu_persetujuan') {
    throw new Error(
      'Persetujuan hanya dapat diberikan pada dokumen berstatus Menunggu Persetujuan.',
    )
  }

  const waktu = new Date().toISOString()
  dokumen.tanggalDisetujui = waktu

  catatPerubahanStatus(dokumen, {
    statusBaru: 'terverifikasi',
    aksi: 'verifikasi',
    aktor,
    peran,
    keterangan: 'Menyetujui dokumen sebagai terverifikasi.',
  })

  // Langsung tayangkan bila belum dipublikasikan (satu sumber data dengan
  // repository). Dokumen Internal/Terbatas tetap mengikuti aturan hak akses.
  if (dokumen.statusPublikasi === 'belum_dipublikasikan') {
    dokumen.statusPublikasi = 'dipublikasikan'
    dokumen.tanggalPublikasi = waktu
    catatPerubahanStatus(dokumen, {
      statusBaru: 'terverifikasi',
      aksi: 'publikasi',
      aktor,
      peran,
      keterangan: 'Menayangkan dokumen di repository sesuai hak akses.',
    })
  }

  simpanDataContoh()
  return salin(dokumen)
}

/**
 * Admin Balitbang menayangkan dokumen terverifikasi di repository.
 * Status publikasi berubah menjadi Dipublikasikan sesuai hak akses.
 */
export async function publikasikanDokumen(id, { aktor, peran, opd } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanBerwenang(dokumen, { aktor, peran, opd })

  if (dokumen.statusVerifikasi !== 'terverifikasi') {
    throw new Error(
      'Dokumen hanya dapat dipublikasikan setelah berstatus Terverifikasi.',
    )
  }
  if (dokumen.statusPublikasi === 'dipublikasikan') {
    throw new Error('Dokumen sudah dipublikasikan.')
  }
  if (dokumen.statusPublikasi !== 'belum_dipublikasikan') {
    throw new Error('Dokumen tidak dapat dipublikasikan pada status publikasi sekarang.')
  }

  const waktu = new Date().toISOString()
  dokumen.statusPublikasi = 'dipublikasikan'
  dokumen.tanggalPublikasi = waktu

  catatPerubahanStatus(dokumen, {
    statusBaru: 'terverifikasi',
    aksi: 'publikasi',
    aktor,
    peran,
    keterangan: 'Menayangkan dokumen di repository sesuai hak akses.',
  })

  return salin(dokumen)
}

/**
 * Admin Balitbang mengembalikan dokumen saat tahap persetujuan ke OPD.
 * Catatan perbaikan wajib diisi. Status menjadi Perlu Perbaikan.
 */
export async function kembalikanDariPersetujuan(
  id,
  { aktor, peran, opd, catatan } = {},
) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanBerwenang(dokumen, { aktor, peran, opd })

  if (dokumen.statusVerifikasi !== 'menunggu_persetujuan') {
    throw new Error(
      'Dokumen hanya dapat dikembalikan saat berstatus Menunggu Persetujuan.',
    )
  }

  const isi = String(catatan ?? '').trim()
  if (!isi) throw new Error('Catatan perbaikan wajib diisi.')

  const waktu = new Date().toISOString()
  if (!CATATAN_PERBAIKAN_TERSIMPAN[id]) {
    CATATAN_PERBAIKAN_TERSIMPAN[id] = salin(catatanPerbaikanContoh(dokumen))
  }
  CATATAN_PERBAIKAN_TERSIMPAN[id].unshift({
    id: `${id}-revisi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dokumenId: id,
    oleh: aktor,
    peran: 'admin_balitbang',
    waktu,
    isi,
    status: 'terbuka',
    diselesaikanWaktu: null,
  })
  dokumen.catatanVerifikasi = isi

  catatPerubahanStatus(dokumen, {
    statusBaru: 'perlu_perbaikan',
    aksi: 'minta_perbaikan',
    aktor,
    peran,
    keterangan: `Mengembalikan dokumen untuk perbaikan. Catatan: ${isi}`,
  })

  return salin(dokumen)
}

/**
 * Admin Balitbang atau Super Admin mengarsipkan dokumen terverifikasi.
 * Dokumen tidak dihapus dan seluruh riwayatnya tetap tersimpan.
 */
export async function arsipkanDokumen(id, { aktor, peran, opd } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanBerwenang(dokumen, { aktor, peran, opd })

  if (dokumen.statusVerifikasi !== 'terverifikasi') {
    throw new Error('Dokumen hanya dapat diarsipkan setelah berstatus Terverifikasi.')
  }

  dokumen.statusPublikasi = 'diarsipkan'
  catatPerubahanStatus(dokumen, {
    statusBaru: 'diarsipkan',
    aksi: 'arsipkan',
    aktor,
    peran,
    keterangan: 'Mengarsipkan dokumen tanpa menghapus riwayat.',
  })

  return salin(dokumen)
}
