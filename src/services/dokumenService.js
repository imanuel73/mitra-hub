// Lapisan service dokumen (SESI 4). Masih memakai data contoh di src/mocks.
// Semua fungsi mengembalikan Promise agar mudah diganti panggilan HTTP.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'

function opdDariKunci(kunci) {
  return OPD_CONTOH.find((opd) => opd.kunci === kunci) ?? null
}

function lengkapi(dokumen) {
  const opd = opdDariKunci(dokumen.opd)
  return {
    ...dokumen,
    opdData: opd ? { ...opd } : null,
    opdNama: opd?.nama ?? 'OPD tidak dikenal',
  }
}

function cocokCari(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.kode,
    dokumen.ringkasan,
    dokumen.penyusun,
    dokumen.lokasi,
    dokumen.subbidang,
    ...(dokumen.kataKunci ?? []),
    lengkapi(dokumen).opdNama,
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

function nilaiUrut(dokumen, kunci) {
  if (kunci === 'opd') return lengkapi(dokumen).opdNama
  if (kunci === 'tanggalUnggah') return new Date(dokumen.tanggalUnggah).getTime()
  return dokumen[kunci]
}

function bandingkan(a, b, kunci, arah) {
  const nilaiA = nilaiUrut(a, kunci)
  const nilaiB = nilaiUrut(b, kunci)
  let hasil = 0
  if (typeof nilaiA === 'number' && typeof nilaiB === 'number') {
    hasil = nilaiA - nilaiB
  } else {
    hasil = String(nilaiA ?? '').localeCompare(String(nilaiB ?? ''), 'id')
  }
  return arah === 'naik' ? hasil : -hasil
}

/**
 * Daftar dokumen dengan pencarian, filter, urutan, dan halaman.
 */
export async function daftarDokumen({
  cari = '',
  sektor = '',
  jenis = '',
  status = '',
  statusPublikasi = '',
  opd = '',
  tahun = '',
  urutan = 'tanggalUnggah',
  arah = 'turun',
  halaman = 1,
  perHalaman = 10,
} = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)

  const hasil = DOKUMEN_CONTOH.filter(
    (dokumen) =>
      cocokCari(dokumen, kueri) &&
      (!sektor || dokumen.sektor === sektor) &&
      (!jenis || dokumen.jenis === jenis) &&
      (!status || dokumen.statusVerifikasi === status) &&
      (!statusPublikasi || dokumen.statusPublikasi === statusPublikasi) &&
      (!opd || dokumen.opd === opd) &&
      (!tahun || String(dokumen.tahun) === String(tahun)),
  ).sort((a, b) => bandingkan(a, b, urutan, arah))

  return buatHalaman(hasil.map(lengkapi), { halaman, perHalaman })
}

/**
 * Satu dokumen lengkap dengan data OPD. Mengembalikan null bila tidak ada.
 */
export async function detailDokumen(id) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  return dokumen ? lengkapi(dokumen) : null
}

/**
 * Dokumen terbaru untuk panel dashboard.
 */
export async function dokumenTerbaru({ batas = 5, opd = '' } = {}) {
  await tunda()
  return DOKUMEN_CONTOH.filter((dokumen) => !opd || dokumen.opd === opd)
    .slice()
    .sort((a, b) => new Date(b.tanggalUnggah) - new Date(a.tanggalUnggah))
    .slice(0, batas)
    .map(lengkapi)
}

/**
 * Hitungan dokumen per status verifikasi, dengan filter OPD opsional.
 */
export async function statistikDokumen({ opd = '' } = {}) {
  await tunda()
  const daftar = DOKUMEN_CONTOH.filter((dokumen) => !opd || dokumen.opd === opd)
  const perStatus = {}

  daftar.forEach((dokumen) => {
    perStatus[dokumen.statusVerifikasi] = (perStatus[dokumen.statusVerifikasi] ?? 0) + 1
  })

  const dipublikasikan = daftar.filter(
    (dokumen) => dokumen.statusPublikasi === 'dipublikasikan',
  ).length

  return {
    total: daftar.length,
    perStatus,
    dipublikasikan,
    menungguVerifikasi: perStatus.menunggu_verifikasi ?? 0,
    dalamPemeriksaan: perStatus.dalam_pemeriksaan ?? 0,
    perluPerbaikan: perStatus.perlu_perbaikan ?? 0,
    diajukanKembali: perStatus.diajukan_kembali ?? 0,
    menungguPersetujuan: perStatus.menunggu_persetujuan ?? 0,
    terverifikasi: perStatus.terverifikasi ?? 0,
    ditolak: perStatus.ditolak ?? 0,
    diarsipkan: perStatus.diarsipkan ?? 0,
    draft: perStatus.draft ?? 0,
  }
}

/**
 * Pilihan tahun yang tersedia pada data, untuk filter.
 */
export async function daftarTahunDokumen() {
  await tunda()
  return [...new Set(DOKUMEN_CONTOH.map((dokumen) => dokumen.tahun))].sort(
    (a, b) => b - a,
  )
}

// Ekspor tambahan untuk pengujian layanan tanpa memuat ulang modul.
export const _internal = { opdDariKunci, cocokCari }
