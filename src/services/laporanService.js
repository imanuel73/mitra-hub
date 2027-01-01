// Lapisan service laporan dan statistik (SESI 10B).
// Semua angka dihitung dari data hidup (bukan angka tetap). Backend asli
// wajib menghitung laporan yang sama di server.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { JENIS_DOKUMEN_CONTOH, SEKTOR_CONTOH } from '../mocks/masterData.js'
import { salin, tunda } from './pembantu.js'
import './penyimpananContoh.js'

function dokumenTersaring({ tahun = '', opd = '' } = {}) {
  return DOKUMEN_CONTOH.filter(
    (dokumen) =>
      (!tahun || String(dokumen.tahun) === String(tahun)) &&
      (!opd || dokumen.opd === opd),
  )
}

function hitungPer(daftarSumber, field, daftarAcuan) {
  const peta = new Map()
  daftarAcuan.forEach((item) => {
    peta.set(item.kunci, { kunci: item.kunci, nama: item.nama, jumlah: 0 })
  })
  daftarSumber.forEach((dokumen) => {
    const kunci = dokumen[field]
    if (!peta.has(kunci)) {
      peta.set(kunci, { kunci, nama: `${kunci} (tidak dikenal)`, jumlah: 0 })
    }
    peta.get(kunci).jumlah += 1
  })
  return [...peta.values()].sort(
    (a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama, 'id'),
  )
}

export function hitungLaporan({ tahun = '', opd = '' } = {}) {
  const daftar = dokumenTersaring({ tahun, opd })
  const daftarTanpaTahun = dokumenTersaring({ opd })
  const opdAktif = OPD_CONTOH.filter((item) => item.aktif !== false)
  const kunciOpdAktif = new Set(opdAktif.map((item) => item.kunci))

  const perOpd = hitungPer(daftar, 'opd', OPD_CONTOH)

  const petaTahun = new Map(
    [...new Set(daftarTanpaTahun.map((dokumen) => Number(dokumen.tahun)))].map(
      (nilaiTahun) => [nilaiTahun, 0],
    ),
  )
  daftar.forEach((dokumen) => {
    const kunci = Number(dokumen.tahun)
    petaTahun.set(kunci, (petaTahun.get(kunci) ?? 0) + 1)
  })
  const perTahun = [...petaTahun.entries()]
    .map(([nilaiTahun, jumlah]) => ({ tahun: nilaiTahun, jumlah }))
    .sort((a, b) => b.tahun - a.tahun)

  const perSektor = hitungPer(daftar, 'sektor', SEKTOR_CONTOH)
  const perJenis = hitungPer(daftar, 'jenis', JENIS_DOKUMEN_CONTOH)

  const opdMengunggah = new Set(
    daftar
      .filter((dokumen) => dokumen.statusVerifikasi !== 'diarsipkan')
      .map((dokumen) => dokumen.opd)
      .filter((kunci) => kunciOpdAktif.has(kunci)),
  )

  return {
    ringkasan: {
      total: daftar.length,
      terverifikasi: daftar.filter(
        (dokumen) => dokumen.statusVerifikasi === 'terverifikasi',
      ).length,
      menungguVerifikasi: daftar.filter(
        (dokumen) => dokumen.statusVerifikasi === 'menunggu_verifikasi',
      ).length,
      perluPerbaikan: daftar.filter(
        (dokumen) => dokumen.statusVerifikasi === 'perlu_perbaikan',
      ).length,
      dipublikasikan: daftar.filter(
        (dokumen) => dokumen.statusPublikasi === 'dipublikasikan',
      ).length,
      diarsipkan: daftar.filter(
        (dokumen) =>
          dokumen.statusVerifikasi === 'diarsipkan' ||
          dokumen.statusPublikasi === 'diarsipkan',
      ).length,
      opdAktifMengunggah: opdMengunggah.size,
      opdAktifTotal: opdAktif.length,
    },
    perOpd,
    perTahun,
    perSektor,
    perJenis,
  }
}

export async function laporanStatistik({ tahun = '', opd = '' } = {}) {
  await tunda()
  return salin(hitungLaporan({ tahun, opd }))
}

export async function opsiLaporan() {
  await tunda()
  return {
    daftarTahun: [...new Set(DOKUMEN_CONTOH.map((dokumen) => dokumen.tahun))].sort(
      (a, b) => b - a,
    ),
    daftarOpd: OPD_CONTOH.map((item) => ({ kunci: item.kunci, nama: item.nama })).sort(
      (a, b) => a.nama.localeCompare(b.nama, 'id'),
    ),
  }
}
