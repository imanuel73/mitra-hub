// Lapisan service riwayat perubahan status dokumen (hanya baca).
//
// Sumber data: RIWAYAT_TERSIMPAN (ditulis oleh catatPerubahanStatus di
// verifikasiService, dokumenService, dan persetujuanService) dengan cadangan
// riwayatStatusContoh untuk dokumen lama yang belum punya rekaman.
//
// HAK AKSES DI SERVICE:
// Penyaringan berdasarkan peran dan OPD dilakukan di lapisan ini, bukan
// hanya di tampilan. Backend asli WAJIB menegakkan aturan yang sama di
// server: Operator OPD hanya boleh menerima riwayat dokumen OPD-nya sendiri
// (tanpa catatan internal Balitbang), Verifikator hanya riwayat
// pemeriksaannya sendiri, dan admin hanya untuk Admin Balitbang/Super Admin.
//
// Catatan internal Balitbang (mis. dokumen.catatanVerifikasi dan catatan
// checklist) tidak pernah dimasukkan ke hasil untuk Operator OPD.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import {
  RIWAYAT_TERSIMPAN,
  riwayatStatusContoh,
} from '../mocks/verifikasiDokumen.js'
import { PERAN, PERAN_MASTER } from '../constants/peran.js'
import { STATUS_VERIFIKASI, ambilStatus } from '../constants/statusDokumen.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import './penyimpananContoh.js'
import {
  cariOpdMaster,
  cariPenggunaMaster,
  getNamaOpd,
  getNamaPengguna,
} from './dataMaster.js'

// Status lama dan status baru bawaan per aksi, dipakai bila entri lama
// belum menyimpan statusLama/statusBaru.
const TRANSISI_DASAR = {
  unggah: { lama: null, baru: 'draft' },
  kirim: { lama: 'draft', baru: 'menunggu_verifikasi' },
  mulai_periksa: { lama: 'menunggu_verifikasi', baru: 'dalam_pemeriksaan' },
  minta_perbaikan: { lama: 'dalam_pemeriksaan', baru: 'perlu_perbaikan' },
  ajukan_kembali: { lama: 'perlu_perbaikan', baru: 'diajukan_kembali' },
  setujui: { lama: 'dalam_pemeriksaan', baru: 'menunggu_persetujuan' },
  verifikasi: { lama: 'menunggu_persetujuan', baru: 'terverifikasi' },
  publikasi: { lama: 'terverifikasi', baru: 'dipublikasikan' },
  tolak: { lama: 'dalam_pemeriksaan', baru: 'ditolak' },
  arsipkan: { lama: 'terverifikasi', baru: 'diarsipkan' },
}

const LABEL_AKSI = {
  unggah: 'Unggah dokumen',
  kirim: 'Kirim verifikasi',
  mulai_periksa: 'Mulai pemeriksaan',
  minta_perbaikan: 'Minta perbaikan',
  ajukan_kembali: 'Ajukan kembali',
  setujui: 'Rekomendasi lulus',
  verifikasi: 'Persetujuan terverifikasi',
  publikasi: 'Publikasi',
  tolak: 'Tolak',
  arsipkan: 'Arsipkan',
}

// Hasil pemeriksaan yang ditampilkan di Riwayat Verifikasi.
export const HASIL_VERIFIKASI = {
  direkomendasikan: {
    label: 'Direkomendasikan Lolos',
    aksi: 'setujui',
  },
  dikembalikan: {
    label: 'Dikembalikan',
    aksi: 'minta_perbaikan',
  },
}

export const OPSI_HASIL_VERIFIKASI = Object.entries(HASIL_VERIFIKASI).map(
  ([kunci, item]) => ({ nilai: kunci, label: item.label }),
)

const URUTAN_STATUS = [...STATUS_VERIFIKASI, 'dipublikasikan']

function namaOpd(kunci) {
  return getNamaOpd(kunci) ?? 'OPD tidak dikenal'
}

function labelStatus(kunci) {
  if (!kunci) return '—'
  return ambilStatus(kunci)?.label ?? kunci
}

function pastikanPeran(pengguna, daftarPeran) {
  // Penjagaan peran di service; backend asli wajib memeriksa peran pada
  // setiap permintaan, bukan hanya mengandalkan penjaga rute front end.
  if (!pengguna || !daftarPeran.includes(pengguna.peran)) {
    throw new Error('Anda tidak memiliki akses ke riwayat ini.')
  }
}

function kunciOpdPengguna(pengguna) {
  return cariOpdMaster(pengguna?.opd)?.kunci ?? null
}

function entriDokumen(dokumen) {
  const mentah = RIWAYAT_TERSIMPAN[dokumen.id] ?? riwayatStatusContoh(dokumen)
  const urut = mentah
    .slice()
    .sort((a, b) => new Date(a.waktu) - new Date(b.waktu))

  let statusBerjalan = null

  const hasil = urut.map((item) => {
    const aksi = item.aksi
    const dasar = TRANSISI_DASAR[aksi]
    let statusLama
    let statusBaru

    if (aksi === 'publikasi') {
      // Publikasi tidak mengubah status verifikasi. Pada riwayat ditampilkan
      // sebagai perubahan status publikasi menjadi Dipublikasikan.
      statusLama = 'terverifikasi'
      statusBaru = 'dipublikasikan'
    } else {
      statusLama =
        item.statusLama !== undefined && item.statusLama !== null
          ? item.statusLama
          : (statusBerjalan ?? dasar?.lama ?? null)
      statusBaru = item.statusBaru ?? dasar?.baru ?? statusBerjalan
    }

    // Simpan status verifikasi berjalan untuk langkah berikutnya.
    const verifikasiBaru = aksi === 'publikasi' ? statusBerjalan : statusBaru
    if (verifikasiBaru) statusBerjalan = verifikasiBaru

    const aktorId = item.aktorId ?? cariPenggunaMaster(item.aktor)?.email ?? null

    return {
      id: item.id,
      waktu: item.waktu,
      aktorId,
      aktor: getNamaPengguna(aktorId ?? item.aktor) ?? item.aktor ?? 'Sistem',
      peran: item.peran || '',
      peranLabel: PERAN[item.peran]?.label ?? item.peran ?? 'Sistem',
      aksi,
      aksiLabel: LABEL_AKSI[aksi] ?? aksi,
      statusLama,
      statusBaru,
      statusLamaLabel: labelStatus(statusLama),
      statusBaruLabel: labelStatus(statusBaru),
      keterangan: item.keterangan ?? '',
      dokumenId: dokumen.id,
      kode: dokumen.kode,
      judul: dokumen.judul,
      tahun: dokumen.tahun,
      opd: dokumen.opd,
      opdNama: namaOpd(dokumen.opd),
    }
  })

  return hasil.sort((a, b) => new Date(b.waktu) - new Date(a.waktu))
}

function cocokCari(entri, kueri, cariOpd = false) {
  if (!kueri) return true
  const teks = [
    entri.judul,
    entri.kode,
    entri.aktor,
    entri.peranLabel,
    entri.keterangan,
    entri.statusLamaLabel,
    entri.statusBaruLabel,
    cariOpd ? entri.opdNama : '',
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

function awalHari(tanggal) {
  const waktu = new Date(`${tanggal}T00:00:00`)
  return Number.isNaN(waktu.getTime()) ? null : waktu.getTime()
}

function akhirHari(tanggal) {
  const waktu = new Date(`${tanggal}T23:59:59.999`)
  return Number.isNaN(waktu.getTime()) ? null : waktu.getTime()
}

function cocokRentang(waktuIso, dari, sampai) {
  const waktu = new Date(waktuIso).getTime()
  const batasAwal = dari ? awalHari(dari) : null
  const batasAkhir = sampai ? akhirHari(sampai) : null
  if (batasAwal !== null && waktu < batasAwal) return false
  if (batasAkhir !== null && waktu > batasAkhir) return false
  return true
}

function urutkanStatus(daftarKunci) {
  return [...daftarKunci].sort(
    (a, b) => URUTAN_STATUS.indexOf(a) - URUTAN_STATUS.indexOf(b),
  )
}

// ---------------------------------------------------------------------------
// A. Operator OPD: Riwayat Pengajuan (hanya dokumen milik OPD sendiri)
// ---------------------------------------------------------------------------

export async function daftarRiwayatPengajuan({
  pengguna,
  cari = '',
  status = '',
  tahun = '',
  halaman = 1,
  perHalaman = 10,
} = {}) {
  await tunda()
  pastikanPeran(pengguna, ['opd'])
  const kunciOpd = kunciOpdPengguna(pengguna)
  if (!kunciOpd) return buatHalaman([], { halaman, perHalaman })

  const kueri = keHurufKecil(cari)
  const hasil = DOKUMEN_CONTOH.filter(
    (dokumen) => dokumen.opd === kunciOpd,
  )
    .flatMap(entriDokumen)
    .filter((entri) => {
      if (status && entri.statusBaru !== status) return false
      if (tahun && String(entri.tahun) !== String(tahun)) return false
      return cocokCari(entri, kueri)
    })
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))

  // Hanya keterangan langkah status yang ditampilkan sebagai catatan.
  // Catatan internal Balitbang tidak ada di objek entri ini.
  return buatHalaman(hasil, { halaman, perHalaman })
}

export async function opsiRiwayatPengajuan({ pengguna } = {}) {
  await tunda()
  pastikanPeran(pengguna, ['opd'])
  const kunciOpd = kunciOpdPengguna(pengguna)
  const dokumenOpd = DOKUMEN_CONTOH.filter(
    (dokumen) => dokumen.opd === kunciOpd,
  )
  const entri = dokumenOpd.flatMap(entriDokumen)
  const kunciStatus = urutkanStatus(
    new Set(entri.map((item) => item.statusBaru).filter(Boolean)),
  )
  return {
    tahun: [...new Set(dokumenOpd.map((dokumen) => dokumen.tahun))].sort(
      (a, b) => b - a,
    ),
    status: kunciStatus.map((kunci) => ({
      nilai: kunci,
      label: labelStatus(kunci),
    })),
  }
}

// ---------------------------------------------------------------------------
// B. Verifikator: Riwayat Verifikasi (hanya pemeriksaan milik sendiri)
// ---------------------------------------------------------------------------

function hasilVerifikasiDariAksi(aksi) {
  const temuan = Object.entries(HASIL_VERIFIKASI).find(
    ([, item]) => item.aksi === aksi,
  )
  if (!temuan) return null
  const [kunci, item] = temuan
  return { hasilKunci: kunci, hasilLabel: item.label }
}

export async function daftarRiwayatVerifikasi({
  pengguna,
  cari = '',
  hasil = '',
  dari = '',
  sampai = '',
  halaman = 1,
  perHalaman = 10,
} = {}) {
  await tunda()
  pastikanPeran(pengguna, ['verifikator'])
  const idPengguna = keHurufKecil(pengguna?.email ?? pengguna?.id)
  const kueri = keHurufKecil(cari)

  const daftar = DOKUMEN_CONTOH.flatMap(entriDokumen)
    .filter(
      (entri) =>
        entri.peran === 'verifikator' &&
        (idPengguna && entri.aktorId
          ? keHurufKecil(entri.aktorId) === idPengguna
          : entri.aktor === pengguna?.nama) &&
        Boolean(hasilVerifikasiDariAksi(entri.aksi)),
    )
    .map((entri) => ({
      ...entri,
      ...hasilVerifikasiDariAksi(entri.aksi),
      tanggalPeriksa: entri.waktu,
      ringkasanCatatan: entri.keterangan,
    }))
    .filter((entri) => {
      if (hasil && entri.hasilKunci !== hasil) return false
      if (!cocokRentang(entri.tanggalPeriksa, dari, sampai)) return false
      if (!kueri) return true
      const teks = [
        entri.judul,
        entri.kode,
        entri.opdNama,
        entri.hasilLabel,
        entri.ringkasanCatatan,
      ]
        .join(' ')
        .toLowerCase()
      return teks.includes(kueri)
    })
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))

  return buatHalaman(daftar, { halaman, perHalaman })
}

// ---------------------------------------------------------------------------
// C. Admin Balitbang dan Super Admin: Riwayat Perubahan Status
// ---------------------------------------------------------------------------

export async function daftarRiwayatPerubahanStatus({
  pengguna,
  cari = '',
  opd = '',
  status = '',
  pelaku = '',
  dari = '',
  sampai = '',
  halaman = 1,
  perHalaman = 10,
} = {}) {
  await tunda()
  pastikanPeran(pengguna, PERAN_MASTER)
  const kueri = keHurufKecil(cari)

  const daftar = DOKUMEN_CONTOH.flatMap(entriDokumen)
    .filter((entri) => {
      if (opd && entri.opd !== opd) return false
      if (status && entri.statusBaru !== status) return false
      if (pelaku && entri.aktor !== pelaku) return false
      if (!cocokRentang(entri.waktu, dari, sampai)) return false
      return cocokCari(entri, kueri, true)
    })
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))

  return buatHalaman(daftar, { halaman, perHalaman })
}

export async function opsiRiwayatPerubahanStatus({ pengguna } = {}) {
  await tunda()
  pastikanPeran(pengguna, PERAN_MASTER)
  const entri = DOKUMEN_CONTOH.flatMap(entriDokumen)

  const pelakuMap = new Map()
  entri.forEach((item) => {
    if (item.aktor && !pelakuMap.has(item.aktor)) {
      pelakuMap.set(item.aktor, {
        nilai: item.aktor,
        label: `${item.aktor} — ${item.peranLabel}`,
      })
    }
  })

  const kunciStatus = urutkanStatus(
    new Set(entri.map((item) => item.statusBaru).filter(Boolean)),
  )

  return {
    opd: OPD_CONTOH.filter((item) => item.aktif !== false)
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    status: kunciStatus.map((kunci) => ({
      nilai: kunci,
      label: labelStatus(kunci),
    })),
    pelaku: [...pelakuMap.values()].sort((a, b) =>
      a.label.localeCompare(b.label, 'id'),
    ),
  }
}

// Ekspor bantu untuk pengujian layanan.
export const _internal = { entriDokumen, salin }
