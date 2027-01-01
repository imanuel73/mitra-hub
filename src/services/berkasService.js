// Fungsi pusat pratinjau dan unduhan berkas (dokumen kajian dan surat
// pimpinan usulan).
//
// Semua halaman WAJIB memakai fungsi ini agar pemeriksaan izin, pengambilan
// berkas, dan pencatatan unduhan hanya ada di satu tempat.
//
// PERHATIAN KEAMANAN: Pemeriksaan izin di service ini hanya untuk prototipe
// front end. Backend asli WAJIB memeriksa izin yang sama di server pada
// setiap permintaan pratinjau/unduhan dan TIDAK BOLEH menyediakan URL berkas
// yang dapat dibuka tanpa otorisasi. Berkas wajib dilayani lewat endpoint
// terotorisasi dari penyimpanan aman.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { USULAN_CONTOH } from '../mocks/usulan.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import { punyaIzinKhusus } from '../utils/aksesRepository.js'
import { buatPdfContoh } from '../utils/pdfContoh.js'
import { ambilBerkasMentah } from './penyimpananBerkas.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { cariPenggunaMaster, getNamaOpd } from './dataMaster.js'
import { tunda } from './pembantu.js'

const AKSI_VALID = ['pratinjau', 'unduh']
const PESAN_IZIN = 'File memerlukan izin'
const PESAN_TIDAK_BOLEH_UNDUH =
  'File ini tidak dapat diunduh karena OPD pemilik tidak mengizinkan unduhan.'

const PERAN_ADMIN = ['admin_balitbang', 'super_admin']

function boleh() {
  return { boleh: true, alasan: '' }
}

function tolak(alasan) {
  return { boleh: false, alasan }
}

function identitasPengguna(pengguna) {
  const master = pengguna
    ? cariPenggunaMaster(pengguna.email ?? pengguna.nama)
    : null
  return {
    peran: pengguna?.peran ?? null,
    email: String(pengguna?.email ?? master?.email ?? '').toLowerCase(),
    nama: String(pengguna?.nama ?? master?.nama ?? ''),
    opd: pengguna?.opd ?? master?.opd ?? null,
  }
}

function objekPenggunaUntukIzin(orang) {
  return { peran: orang.peran, email: orang.email, opd: orang.opd }
}

/**
 * Memeriksa hak akses berkas dokumen kajian untuk aksi "pratinjau" atau
 * "unduh". Mengembalikan { boleh, alasan }.
 */
export function izinBerkasDokumen(dokumen, pengguna = null, aksi = 'pratinjau') {
  if (!dokumen) return tolak('Dokumen tidak ditemukan.')
  if (!AKSI_VALID.includes(aksi)) return tolak('Aksi berkas tidak dikenal.')

  const orang = identitasPengguna(pengguna)
  const izinUnduh = Boolean(dokumen.izinUnduh)
  const cekUnduh = () => {
    if (aksi === 'unduh' && !izinUnduh) return tolak(PESAN_TIDAK_BOLEH_UNDUH)
    return boleh()
  }

  // Admin Balitbang dan Super Admin: semua dokumen.
  if (PERAN_ADMIN.includes(orang.peran)) {
    return cekUnduh()
  }

  // Verifikator: hanya dokumen yang ditugaskan kepadanya.
  if (orang.peran === 'verifikator') {
    const ditugaskan = dokumen.verifikatorId
      ? Boolean(orang.email) &&
        String(dokumen.verifikatorId).toLowerCase() === orang.email
      : Boolean(orang.nama && dokumen.verifikator === orang.nama)
    if (!ditugaskan) return tolak(PESAN_IZIN)
    return cekUnduh()
  }

  // Operator OPD: dokumen OPD-nya sendiri (semua status) dan dokumen publik.
  // Internal OPD hanya milik OPD-nya; Terbatas dan Metadata Publik File
  // Terbatas hanya bila diberi izin khusus.
  if (orang.peran === 'opd') {
    const milikOpd = Boolean(orang.opd && dokumen.opd === orang.opd)
    const tingkat = dokumen.tingkatAkses
    const dipublikasikan = dokumen.statusPublikasi === 'dipublikasikan'
    const izinKhusus = punyaIzinKhusus(dokumen, objekPenggunaUntukIzin(orang))
    let bolehAkses = false

    if (milikOpd) {
      if (tingkat === 'publik' || tingkat === 'internal_opd') {
        bolehAkses = true
      } else if (
        tingkat === 'terbatas' ||
        tingkat === 'metadata_publik_file_terbatas'
      ) {
        bolehAkses = izinKhusus
      }
    } else if (dipublikasikan) {
      if (tingkat === 'publik') {
        bolehAkses = true
      } else if (
        tingkat === 'terbatas' ||
        tingkat === 'metadata_publik_file_terbatas'
      ) {
        bolehAkses = izinKhusus
      }
    }

    if (!bolehAkses) return tolak(PESAN_IZIN)
    return cekUnduh()
  }

  // Tamu: hanya dokumen Dipublikasikan dengan akses Publik. Draft, Ditolak,
  // Diarsipkan, dan Metadata Publik File Terbatas tidak boleh dibuka.
  if (
    dokumen.statusPublikasi !== 'dipublikasikan' ||
    ['draft', 'ditolak', 'diarsipkan'].includes(dokumen.statusVerifikasi)
  ) {
    return tolak('Dokumen belum dipublikasikan atau tidak tersedia untuk publik.')
  }
  if (dokumen.tingkatAkses !== 'publik') return tolak(PESAN_IZIN)
  return cekUnduh()
}

/**
 * Memeriksa hak akses surat pimpinan usulan.
 * Admin/Super Admin boleh pratinjau dan unduh; Operator OPD yang terkait
 * (tujuan atau pengusul) hanya boleh pratinjau ("hanya lihat").
 */
export function izinBerkasSurat(usulan, pengguna = null, aksi = 'pratinjau') {
  if (!usulan) return tolak('Usulan tidak ditemukan.')
  if (!usulan.surat) return tolak('Usulan ini tidak memiliki surat pimpinan.')
  if (!AKSI_VALID.includes(aksi)) return tolak('Aksi berkas tidak dikenal.')

  const orang = identitasPengguna(pengguna)
  if (PERAN_ADMIN.includes(orang.peran)) return boleh()

  if (orang.peran === 'opd') {
    const pengusul = Boolean(
      usulan.asal === 'opd' &&
        usulan.opdPengusul &&
        usulan.opdPengusul === orang.opd,
    )
    const tujuan = Boolean(usulan.opdTujuan && usulan.opdTujuan === orang.opd)
    if (pengusul || tujuan) {
      // Surat pimpinan hanya dapat dilihat oleh Operator OPD.
      if (aksi === 'unduh') return tolak(PESAN_IZIN)
      return boleh()
    }
  }

  return tolak(PESAN_IZIN)
}

function ekstensiDariNama(nama) {
  const bersih = String(nama ?? '').trim()
  const titik = bersih.lastIndexOf('.')
  return titik >= 0 ? bersih.slice(titik + 1).toLowerCase() : ''
}

function tipeDariNama(nama, tipe) {
  const tipeBersih = String(tipe ?? '').trim()
  if (tipeBersih) return tipeBersih
  const ekstensi = ekstensiDariNama(nama)
  if (ekstensi === 'pdf') return 'application/pdf'
  if (ekstensi === 'docx')
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  if (ekstensi === 'xlsx')
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  if (ekstensi === 'pptx')
    return 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  return 'application/octet-stream'
}

/**
 * Metadata berkas dokumen untuk tampilan. Dokumen contoh (seed) yang belum
 * punya berkas memakai PDF contoh satu halaman yang dibuat saat dibutuhkan.
 */
export function metadataBerkasDokumen(dokumen) {
  if (!dokumen) return null
  if (!dokumen.berkas) {
    const blob = buatPdfContoh({
      baris: [
        dokumen.judul ? `Judul: ${dokumen.judul}` : '',
        `OPD: ${getNamaOpd(dokumen.opd) ?? dokumen.opd ?? '—'}`,
        `Tahun: ${dokumen.tahun ?? '—'}`,
      ],
    })
    return {
      nama: `${dokumen.kode ?? 'dokumen'}-berkas-contoh.pdf`,
      ukuran: Number(blob.size) || 0,
      tipe: 'application/pdf',
      contoh: true,
      file_id: null,
    }
  }
  const nama = dokumen.berkas.nama ?? `${dokumen.kode ?? 'dokumen'}-berkas`
  return {
    nama,
    ukuran: Number(dokumen.berkas.ukuran) || 0,
    tipe: tipeDariNama(nama, dokumen.berkas.tipe),
    contoh: false,
    file_id: dokumen.berkas.file_id ?? null,
  }
}

/**
 * Metadata surat pimpinan usulan untuk tampilan. Surat contoh (seed) tanpa
 * berkas memakai PDF contoh yang dibuat saat dibutuhkan.
 */
export function metadataBerkasSurat(usulan) {
  if (!usulan?.surat) return null
  const surat = usulan.surat
  if (!surat.file_id) {
    const blob = buatPdfContoh({
      baris: [
        'Surat pimpinan',
        `Kode usulan: ${usulan.kode ?? '—'}`,
        `Perihal: ${usulan.usulan ?? '—'}`,
        usulan.instansi ? `Instansi: ${usulan.instansi}` : '',
      ],
    })
    return {
      nama: surat.nama ?? `surat-pimpinan-${usulan.kode ?? 'usulan'}.pdf`,
      ukuran: Number(blob.size) || 0,
      tipe: 'application/pdf',
      contoh: true,
      file_id: null,
    }
  }
  const nama = surat.nama ?? `surat-pimpinan-${usulan.kode ?? 'usulan'}.pdf`
  return {
    nama,
    ukuran: Number(surat.ukuran) || 0,
    tipe: tipeDariNama(nama, surat.tipe),
    contoh: false,
    file_id: surat.file_id,
  }
}

/**
 * Apakah berkas bisa dipratinjau di peramban (hanya PDF).
 */
export function berkasBisaDilihat(meta) {
  if (!meta) return false
  const tipe = String(meta.tipe ?? '').toLowerCase()
  const nama = String(meta.nama ?? '').toLowerCase()
  return (
    tipe === 'application/pdf' ||
    tipe === 'application/x-pdf' ||
    nama.endsWith('.pdf')
  )
}

/**
 * Label format singkat untuk tampilan (PDF, DOCX, XLSX, ...).
 */
export function labelFormatBerkas(meta) {
  if (!meta) return '—'
  const ekstensi = ekstensiDariNama(meta.nama)
  if (ekstensi) return ekstensi.toUpperCase()
  const tipe = String(meta.tipe ?? '').toLowerCase()
  if (tipe === 'application/pdf') return 'PDF'
  return 'Berkas'
}

function buatSuratContoh(usulan) {
  return buatPdfContoh({
    baris: [
      'Surat pimpinan',
      `Kode usulan: ${usulan.kode ?? '—'}`,
      `Perihal: ${usulan.usulan ?? '—'}`,
      usulan.instansi ? `Instansi: ${usulan.instansi}` : '',
    ],
  })
}

function buatDokumenContoh(dokumen) {
  return buatPdfContoh({
    baris: [
      dokumen.judul ? `Judul: ${dokumen.judul}` : '',
      `OPD: ${getNamaOpd(dokumen.opd) ?? dokumen.opd ?? '—'}`,
      `Tahun: ${dokumen.tahun ?? '—'}`,
    ],
  })
}

function catatUnduhan({ pengguna, jenis, dokumen, usulan, nama }) {
  const orang = identitasPengguna(pengguna)
  const masuk = Boolean(pengguna && orang.peran)
  const aktor = masuk
    ? orang.nama || orang.email || 'Pengguna'
    : 'tamu'
  const aktorId = masuk ? orang.email || null : null
  const peran = masuk ? orang.peran : 'tamu'

  if (jenis === 'surat_usulan') {
    catatAktivitasContoh({
      aktor,
      aktorId,
      peran,
      aksi: 'unduh',
      dokumenId: null,
      jenisEntitas: 'usulan',
      entitasId: usulan.id,
      keterangan: `Mengunduh surat pimpinan "${nama}" untuk usulan ${usulan.kode}.`,
    })
  } else {
    catatAktivitasContoh({
      aktor,
      aktorId,
      peran,
      aksi: 'unduh',
      dokumenId: dokumen.id,
      jenisEntitas: 'dokumen',
      entitasId: dokumen.id,
      keterangan: `Mengunduh berkas "${nama}" untuk dokumen ${dokumen.kode} - ${dokumen.judul}.`,
    })
  }
  simpanDataContoh()
}

/**
 * Mengambil berkas untuk pratinjau atau unduhan.
 *
 * @param {string} id id dokumen (atau id usulan bila jenis "surat_usulan")
 * @param {'pratinjau'|'unduh'} aksi
 * @param {{ pengguna?: object|null, jenis?: 'dokumen'|'surat_usulan' }} opsi
 * @returns {Promise<{ blob: Blob, nama: string, tipe: string, ukuran: number,
 *   contoh: boolean }>}
 */
export async function ambilBerkas(
  id,
  aksi = 'pratinjau',
  { pengguna = null, jenis = 'dokumen' } = {},
) {
  await tunda()
  if (!AKSI_VALID.includes(aksi)) {
    throw new Error('Aksi berkas tidak dikenal.')
  }

  if (jenis === 'surat_usulan') {
    const usulan = USULAN_CONTOH.find((item) => item.id === id)
    if (!usulan) throw new Error('Usulan tidak ditemukan.')
    const izin = izinBerkasSurat(usulan, pengguna, aksi)
    if (!izin.boleh) throw new Error(izin.alasan)
    if (!usulan.surat) throw new Error('Usulan ini tidak memiliki surat pimpinan.')

    const meta = metadataBerkasSurat(usulan)
    let blob
    if (usulan.surat.file_id) {
      const rekaman = await ambilBerkasMentah(usulan.surat.file_id)
      if (!rekaman?.blob) throw new Error('Berkas tidak ditemukan.')
      blob = rekaman.blob
    } else {
      // Berkas contoh dibuat saat dibutuhkan, tidak disimpan permanen.
      blob = buatSuratContoh(usulan)
    }

    const hasil = {
      blob,
      nama: meta.nama,
      tipe: tipeDariNama(meta.nama, blob.type || meta.tipe),
      ukuran: Number(blob.size) || meta.ukuran || 0,
      contoh: meta.contoh,
    }
    if (aksi === 'unduh') {
      catatUnduhan({ pengguna, jenis, usulan, nama: hasil.nama })
    }
    return hasil
  }

  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')
  const izin = izinBerkasDokumen(dokumen, pengguna, aksi)
  if (!izin.boleh) throw new Error(izin.alasan)

  const meta = metadataBerkasDokumen(dokumen)
  let blob
  if (!dokumen.berkas) {
    // Dokumen contoh (seed) tanpa berkas: buat PDF tiruan satu halaman.
    blob = buatDokumenContoh(dokumen)
  } else if (dokumen.berkas.file_id) {
    const rekaman = await ambilBerkasMentah(dokumen.berkas.file_id)
    if (!rekaman?.blob) throw new Error('Berkas tidak ditemukan.')
    blob = rekaman.blob
  } else {
    // Metadata berkas lama tanpa file_id: berkas aslinya tidak tersedia.
    throw new Error('Berkas tidak ditemukan.')
  }

  const hasil = {
    blob,
    nama: meta.nama,
    tipe: tipeDariNama(meta.nama, blob.type || meta.tipe),
    ukuran: Number(blob.size) || meta.ukuran || 0,
    contoh: meta.contoh,
  }
  if (aksi === 'unduh') {
    catatUnduhan({ pengguna, jenis, dokumen, nama: hasil.nama })
  }
  return hasil
}
