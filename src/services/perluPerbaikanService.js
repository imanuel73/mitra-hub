// Lapisan service halaman Dokumen Perlu Perbaikan (Admin Balitbang dan
// Super Admin). Hanya baca, ditambah aksi Kirim Pengingat. Sistem notifikasi
// belum tersedia, sehingga pengingat dicatat di activity_logs.
// Penjagaan peran di service hanya untuk front end; backend asli WAJIB
// menegakkan aturan yang sama di server.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import {
  CATATAN_PERBAIKAN_TERSIMPAN,
  RIWAYAT_TERSIMPAN,
  catatanPerbaikanContoh,
  riwayatStatusContoh,
} from '../mocks/verifikasiDokumen.js'
import { ambilJenisDokumen } from '../constants/jenisDokumen.js'
import { ambilSektor } from '../constants/sektor.js'
import { AMBANG_PERBAIKAN_HARI } from '../constants/ambangWaktu.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import {
  cariPenggunaMaster,
  getNamaOpd,
  getNamaPengguna,
} from './dataMaster.js'
import { aktorPengguna, pastikanAdminAlur } from './penjagaAdmin.js'
import { catatNotifikasi, penerimaOpd } from './notifikasiService.js'

function catatanMentah(dokumen) {
  if (CATATAN_PERBAIKAN_TERSIMPAN[dokumen.id]) {
    return salin(CATATAN_PERBAIKAN_TERSIMPAN[dokumen.id])
  }
  return salin(catatanPerbaikanContoh(dokumen))
}

function catatanLengkap(dokumen) {
  return catatanMentah(dokumen).map((catatan) => ({
    ...catatan,
    oleh: getNamaPengguna(catatan.olehId ?? catatan.oleh) ?? catatan.oleh,
  }))
}

function hitungLamaHari(nilai) {
  const mulai = new Date(nilai).getTime()
  if (Number.isNaN(mulai)) return 0
  return Math.max(0, Math.floor((Date.now() - mulai) / 86400000))
}

function lengkapiPerbaikan(dokumen) {
  const catatan = catatanLengkap(dokumen)
  const terbaru = catatan[0] ?? null
  const riwayat = RIWAYAT_TERSIMPAN[dokumen.id] ?? riwayatStatusContoh(dokumen)
  const entriKembali = riwayat.find((item) => item.aksi === 'minta_perbaikan')
  const olehId =
    terbaru?.olehId ??
    cariPenggunaMaster(terbaru?.oleh)?.email ??
    dokumen.verifikatorId ??
    cariPenggunaMaster(dokumen.verifikator)?.email ??
    null
  const verifikatorPengembali =
    getNamaPengguna(olehId ?? terbaru?.oleh ?? dokumen.verifikator) ??
    terbaru?.oleh ??
    dokumen.verifikator ??
    null
  const tanggalDikembalikan =
    terbaru?.waktu ?? entriKembali?.waktu ?? dokumen.tanggalUnggah
  const lamaMenungguPerbaikanHari = hitungLamaHari(tanggalDikembalikan)
  const ringkasanCatatan =
    (catatan.find((item) => item.status === 'terbuka') ?? terbaru)?.isi ??
    dokumen.catatanVerifikasi ??
    ''

  return {
    ...dokumen,
    opdNama: getNamaOpd(dokumen.opd) ?? 'OPD tidak dikenal',
    sektorNama: ambilSektor(dokumen.sektor)?.nama ?? '—',
    jenisNama: ambilJenisDokumen(dokumen.jenis)?.nama ?? '—',
    verifikatorPengembaliId: olehId,
    verifikatorPengembali,
    tanggalDikembalikan,
    lamaMenungguPerbaikanHari,
    melewatiAmbang: lamaMenungguPerbaikanHari > AMBANG_PERBAIKAN_HARI,
    ringkasanCatatan,
    catatanPerbaikan: catatan,
  }
}

function cocokCariPerbaikan(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.kode,
    dokumen.opdNama,
    dokumen.verifikatorPengembali,
    dokumen.ringkasanCatatan,
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

function dokumenPerluPerbaikan() {
  return DOKUMEN_CONTOH.filter(
    (dokumen) => dokumen.statusVerifikasi === 'perlu_perbaikan',
  ).map(lengkapiPerbaikan)
}

/**
 * Daftar dokumen berstatus Perlu Perbaikan dari seluruh OPD.
 * Filter: pencarian, OPD, tahun, verifikator pengembali, keterlambatan.
 */
export async function daftarPerluPerbaikan({
  pengguna,
  cari = '',
  opd = '',
  tahun = '',
  verifikator = '',
  keterlambatan = '',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Dokumen Perlu Perbaikan')
  const kueri = keHurufKecil(cari)
  const masterVerifikator = verifikator ? cariPenggunaMaster(verifikator) : null

  const hasil = dokumenPerluPerbaikan()
    .filter(
      (dokumen) =>
        cocokCariPerbaikan(dokumen, kueri) &&
        (!opd || dokumen.opd === opd) &&
        (!tahun || String(dokumen.tahun) === String(tahun)) &&
        (!verifikator ||
          dokumen.verifikatorPengembaliId === masterVerifikator?.email ||
          dokumen.verifikatorPengembaliId === verifikator ||
          dokumen.verifikatorPengembali === verifikator ||
          (masterVerifikator &&
            dokumen.verifikatorPengembali === masterVerifikator.nama)) &&
        (!keterlambatan ||
          (keterlambatan === 'melewati' && dokumen.melewatiAmbang) ||
          (keterlambatan === 'belum' && !dokumen.melewatiAmbang)),
    )
    .sort(
      (a, b) =>
        new Date(a.tanggalDikembalikan).getTime() -
        new Date(b.tanggalDikembalikan).getTime(),
    )

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Pilihan filter halaman Dokumen Perlu Perbaikan.
 */
export async function opsiPerluPerbaikan({ pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Dokumen Perlu Perbaikan')
  const daftar = dokumenPerluPerbaikan()

  const verifikatorMap = new Map()
  daftar.forEach((dokumen) => {
    if (!dokumen.verifikatorPengembali) return
    const nilai = dokumen.verifikatorPengembaliId ?? dokumen.verifikatorPengembali
    if (!verifikatorMap.has(nilai)) {
      verifikatorMap.set(nilai, {
        nilai,
        label: dokumen.verifikatorPengembali,
      })
    }
  })

  return {
    opd: OPD_CONTOH.filter((item) => item.aktif !== false)
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    tahun: [...new Set(daftar.map((dokumen) => dokumen.tahun))]
      .sort((a, b) => b - a)
      .map((nilai) => ({ nilai: String(nilai), label: String(nilai) })),
    verifikator: [...verifikatorMap.values()].sort((a, b) =>
      a.label.localeCompare(b.label, 'id'),
    ),
    keterlambatan: [
      {
        nilai: 'melewati',
        label: `Melewati ambang (${AMBANG_PERBAIKAN_HARI} hari)`,
      },
      { nilai: 'belum', label: `Belum melewati ambang` },
    ],
  }
}

/**
 * Detail satu dokumen Perlu Perbaikan beserta seluruh catatan perbaikannya.
 */
export async function detailPerluPerbaikan(id, { pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Dokumen Perlu Perbaikan')
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen || dokumen.statusVerifikasi !== 'perlu_perbaikan') return null
  return lengkapiPerbaikan(dokumen)
}

/**
 * Mengirim pengingat perbaikan untuk OPD. Sistem notifikasi belum ada,
 * sehingga pengingat dicatat di activity_logs (riwayat aktivitas).
 */
export async function kirimPengingatPerbaikan(id, { pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Dokumen Perlu Perbaikan')
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')
  if (dokumen.statusVerifikasi !== 'perlu_perbaikan') {
    throw new Error(
      'Pengingat hanya dapat dikirim untuk dokumen berstatus Perlu Perbaikan.',
    )
  }

  const lengkap = lengkapiPerbaikan(dokumen)
  const { aktor, aktorId, peran } = aktorPengguna(pengguna)
  const keterangan =
    `Mengirim pengingat perbaikan kepada ${lengkap.opdNama} untuk dokumen ` +
    `"${lengkap.judul}" (${lengkap.kode}); menunggu perbaikan ` +
    `${lengkap.lamaMenungguPerbaikanHari} hari. Sistem notifikasi belum ` +
    `tersedia, pengingat dicatat di riwayat aktivitas.`

  const log = catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi: 'pengingat',
    dokumenId: dokumen.id,
    jenisEntitas: 'dokumen',
    entitasId: dokumen.id,
    keterangan,
  })

  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'pengingat_perbaikan',
    judul: 'Pengingat perbaikan dokumen',
    pesan: `Dokumen ${dokumen.kode} perlu diperbaiki. Sudah menunggu ${lengkap.lamaMenungguPerbaikanHari} hari.`,
    tautan: `/opd/perlu-perbaikan/${dokumen.id}`,
    aktorId,
  })

  simpanDataContoh()

  return salin(log)
}
