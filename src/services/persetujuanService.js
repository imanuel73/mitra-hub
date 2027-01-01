// Lapisan service persetujuan publikasi (SESI 8).
// Memisahkan persetujuan (status Terverifikasi) dan publikasi
// (status publikasi Dipublikasikan). Hanya Admin Balitbang yang berwenang.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { PERAN_MASTER, PERAN_PERSETUJUAN } from '../constants/peran.js'
import { STATUS_DOKUMEN, STATUS_VERIFIKASI } from '../constants/statusDokumen.js'
import { salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { catatPerubahanStatus } from './verifikasiService.js'
import { cariPenggunaMaster } from './dataMaster.js'
import { ringkasTeks } from './notifikasiService.js'
import {
  catatNotifikasi,
  penerimaOpd,
} from './notifikasiService.js'
import {
  CATATAN_PERBAIKAN_TERSIMPAN,
  RIWAYAT_TERSIMPAN,
  catatanPerbaikanContoh,
  riwayatStatusContoh,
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

  if (
    peran === 'opd' &&
    (opd === dokumen.opd ||
      aktor === dokumen.pengunggah ||
      (dokumen.pengunggahId &&
        cariPenggunaMaster(aktor)?.email === dokumen.pengunggahId))
  ) {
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

  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_disetujui',
    judul: 'Dokumen disetujui',
    pesan: `Dokumen ${dokumen.kode} disetujui dan ditayangkan di repository.`,
    tautan: `/opd/dokumen/${dokumen.id}`,
    aktorId,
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

  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_dipublikasikan',
    judul: 'Dokumen dipublikasikan',
    pesan: `Dokumen ${dokumen.kode} telah dipublikasikan di repository sesuai hak akses.`,
    tautan: `/opd/dokumen/${dokumen.id}`,
    aktorId,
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
    olehId: cariPenggunaMaster(aktor)?.email ?? null,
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

/**
 * Admin Balitbang atau Super Admin mengarsipkan dokumen terverifikasi.
 * Dokumen tidak dihapus dan seluruh riwayatnya tetap tersimpan.
 */
export async function arsipkanDokumen(id, { aktor, peran, opd, alasan } = {}) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanBerwenang(dokumen, { aktor, peran, opd })

  if (dokumen.statusVerifikasi !== 'terverifikasi') {
    throw new Error('Dokumen hanya dapat diarsipkan setelah berstatus Terverifikasi.')
  }

  const isiAlasan = String(alasan ?? '').trim()
  // Simpan status sebelum pengarsipan agar dapat dipulihkan kembali.
  dokumen.statusVerifikasiSebelumArsip = dokumen.statusVerifikasi
  dokumen.statusPublikasiSebelumArsip = dokumen.statusPublikasi
  dokumen.statusPublikasi = 'diarsipkan'
  catatPerubahanStatus(dokumen, {
    statusBaru: 'diarsipkan',
    aksi: 'arsipkan',
    aktor,
    peran,
    keterangan: isiAlasan
      ? `Mengarsipkan dokumen tanpa menghapus riwayat. Alasan: ${isiAlasan}`
      : 'Mengarsipkan dokumen tanpa menghapus riwayat.',
  })

  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_diarsipkan',
    judul: 'Dokumen diarsipkan',
    pesan: isiAlasan
      ? `Dokumen ${dokumen.kode} diarsipkan. Alasan: ${ringkasTeks(isiAlasan, 120)}`
      : `Dokumen ${dokumen.kode} diarsipkan.`,
    tautan: `/opd/dokumen/${dokumen.id}`,
    aktorId,
  })

  return salin(dokumen)
}

const STATUS_DIPULIHKAN_VALID = STATUS_VERIFIKASI.filter(
  (kunci) => kunci !== 'diarsipkan',
)

function pastikanAdminArsip({ aktor, peran } = {}) {
  if (!aktor) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }
  if (!PERAN_MASTER.includes(peran)) {
    throw new Error(
      'Hanya Admin Balitbang atau Super Admin yang dapat mengeluarkan dokumen dari arsip.',
    )
  }
}

/**
 * Admin Balitbang atau Super Admin mengeluarkan dokumen dari arsip.
 * Status dikembalikan ke status sebelum pengarsipan dari riwayat status.
 * Bila status sebelumnya tidak dapat ditentukan, dokumen dikembalikan ke
 * Terverifikasi (belum dipublikasikan). Riwayat tidak dihapus.
 */
export async function keluarkanDariArsip(
  id,
  { aktor, peran, opd, alasan } = {},
) {
  await tunda()
  const dokumen = cariDokumen(id)
  pastikanAdminArsip({ aktor, peran })

  if (
    dokumen.statusVerifikasi !== 'diarsipkan' &&
    dokumen.statusPublikasi !== 'diarsipkan'
  ) {
    throw new Error(
      'Hanya dokumen berstatus Diarsipkan yang dapat dikeluarkan dari arsip.',
    )
  }

  const riwayat = RIWAYAT_TERSIMPAN[id] ?? riwayatStatusContoh(dokumen)
  const entriArsip = riwayat.find((item) => item.aksi === 'arsipkan')
  const pernahDipublikasikan =
    riwayat.some((item) => item.aksi === 'publikasi') ||
    dokumen.statusPublikasiSebelumArsip === 'dipublikasikan'

  let statusVerifikasi = entriArsip?.statusLama
  if (statusVerifikasi === 'dipublikasikan') statusVerifikasi = 'terverifikasi'

  let fallback = false
  if (!STATUS_DIPULIHKAN_VALID.includes(statusVerifikasi)) {
    const dariSimpanan = dokumen.statusVerifikasiSebelumArsip
    if (STATUS_DIPULIHKAN_VALID.includes(dariSimpanan)) {
      statusVerifikasi = dariSimpanan
    } else {
      statusVerifikasi = 'terverifikasi'
      fallback = true
    }
  }

  const statusPublikasi =
    !fallback &&
    pernahDipublikasikan &&
    statusVerifikasi === 'terverifikasi'
      ? 'dipublikasikan'
      : 'belum_dipublikasikan'

  const isiAlasan = String(alasan ?? '').trim()
  const labelStatus = STATUS_DOKUMEN[statusVerifikasi]?.label ?? statusVerifikasi
  let keterangan = fallback
    ? 'Mengeluarkan dokumen dari arsip. Status sebelumnya tidak dapat ditentukan, dokumen dikembalikan ke Terverifikasi (belum dipublikasikan).'
    : `Mengeluarkan dokumen dari arsip. Status dikembalikan ke ${labelStatus}${
        statusPublikasi === 'dipublikasikan'
          ? ' dan ditayangkan kembali di repository sesuai hak akses'
          : ''
      }.`
  if (isiAlasan) keterangan += ` Alasan: ${isiAlasan}`

  dokumen.statusPublikasi = statusPublikasi
  if (statusPublikasi === 'dipublikasikan' && !dokumen.tanggalPublikasi) {
    dokumen.tanggalPublikasi = new Date().toISOString()
  }
  delete dokumen.statusVerifikasiSebelumArsip
  delete dokumen.statusPublikasiSebelumArsip

  catatPerubahanStatus(dokumen, {
    statusBaru: statusVerifikasi,
    aksi: 'keluarkan_arsip',
    aktor,
    peran,
    keterangan,
  })

  return {
    dokumen: salin(dokumen),
    statusDipulihkan: statusVerifikasi,
    statusPublikasiDipulihkan: statusPublikasi,
    fallback,
  }
}
