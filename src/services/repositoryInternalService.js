// Lapisan service repository internal (Admin Balitbang & Super Admin).
// Berbeda dari repository publik (/repository): halaman ini menampilkan
// SEMUA dokumen dari SEMUA status, tanpa aturan akses publik.
// Catatan: penjagaan peran di sini hanya untuk kenyamanan pengguna di front
// end. Backend asli WAJIB menegakkan aturan peran yang sama di server.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { PERAN_MASTER } from '../constants/peran.js'
import {
  STATUS_DOKUMEN,
  STATUS_PUBLIKASI,
  STATUS_VERIFIKASI,
} from '../constants/statusDokumen.js'
import { TINGKAT_AKSES } from '../constants/tingkatAkses.js'
import { daftarJenisAktif, ambilJenisDokumen } from '../constants/jenisDokumen.js'
import { daftarSektorAktif, ambilSektor } from '../constants/sektor.js'
import { buatHalaman, keHurufKecil, tunda } from './pembantu.js'
import { cariPenggunaMaster, getNamaOpd, getNamaPengguna } from './dataMaster.js'

function pastikanAdminInternal(pengguna) {
  if (!pengguna || !PERAN_MASTER.includes(pengguna.peran)) {
    throw new Error(
      'Akses ditolak. Repository dokumen internal hanya dapat dibuka oleh Admin Balitbang dan Super Admin.',
    )
  }
}

function lengkapi(dokumen) {
  const pengunggahId =
    dokumen.pengunggahId ?? cariPenggunaMaster(dokumen.pengunggah)?.email ?? null
  const verifikatorId =
    dokumen.verifikatorId ?? cariPenggunaMaster(dokumen.verifikator)?.email ?? null
  return {
    ...dokumen,
    opdNama: getNamaOpd(dokumen.opd) ?? 'OPD tidak dikenal',
    pengunggahId,
    pengunggah:
      getNamaPengguna(pengunggahId ?? dokumen.pengunggah) ??
      dokumen.pengunggah ??
      '',
    verifikatorId,
    verifikator:
      getNamaPengguna(verifikatorId ?? dokumen.verifikator) ??
      dokumen.verifikator ??
      null,
    sektorNama: ambilSektor(dokumen.sektor)?.nama ?? '—',
    jenisNama: ambilJenisDokumen(dokumen.jenis)?.nama ?? '—',
  }
}

function cocokCari(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.kode,
    dokumen.opdNama,
    dokumen.tahun,
    dokumen.sektorNama,
    dokumen.jenisNama,
    dokumen.lokasi,
    dokumen.subbidang,
    dokumen.ringkasan,
    dokumen.penyusun,
    ...(dokumen.kataKunci ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

function nilaiUrut(dokumen, kunci) {
  if (kunci === 'tanggalUnggah' || kunci === 'tanggalPublikasi') {
    return new Date(dokumen[kunci] ?? 0).getTime() || 0
  }
  return dokumen[kunci]
}

function bandingkan(a, b, kunci, arah) {
  const nilaiA = nilaiUrut(a, kunci)
  const nilaiB = nilaiUrut(b, kunci)
  let hasil = 0
  if (typeof nilaiA === 'number' && typeof nilaiB === 'number') {
    hasil = nilaiA - nilaiB
  } else {
    hasil = String(nilaiA ?? '').localeCompare(String(nilaiB ?? ''), 'id', {
      numeric: true,
      sensitivity: 'base',
    })
  }
  return arah === 'naik' ? hasil : -hasil
}

/**
 * Daftar seluruh dokumen untuk repository internal: semua status verifikasi
 * dan semua status publikasi, termasuk yang sudah Diarsipkan.
 */
export async function daftarRepositoryInternal({
  pengguna,
  cari = '',
  opd = '',
  tahun = '',
  sektor = '',
  jenis = '',
  statusVerifikasi = '',
  statusPublikasi = '',
  akses = '',
  urutan = 'tanggalUnggah',
  arah = 'turun',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  pastikanAdminInternal(pengguna)

  const kueri = keHurufKecil(cari)
  const hasil = DOKUMEN_CONTOH.map(lengkapi)
    .filter(
      (dokumen) =>
        cocokCari(dokumen, kueri) &&
        (!opd || dokumen.opd === opd) &&
        (!tahun || String(dokumen.tahun) === String(tahun)) &&
        (!sektor || dokumen.sektor === sektor) &&
        (!jenis || dokumen.jenis === jenis) &&
        (!statusVerifikasi || dokumen.statusVerifikasi === statusVerifikasi) &&
        (!statusPublikasi || dokumen.statusPublikasi === statusPublikasi) &&
        (!akses || dokumen.tingkatAkses === akses),
    )
    .sort((a, b) => bandingkan(a, b, urutan, arah))

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Pilihan filter repository internal. Status dan akses dibaca dari konstanta
 * terpusat.
 */
export async function opsiRepositoryInternal({ pengguna } = {}) {
  await tunda()
  pastikanAdminInternal(pengguna)

  return {
    opd: OPD_CONTOH.filter((opd) => opd.aktif !== false)
      .map((opd) => ({ nilai: opd.kunci, label: opd.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    tahun: [...new Set(DOKUMEN_CONTOH.map((dokumen) => dokumen.tahun))]
      .sort((a, b) => b - a)
      .map((tahun) => ({ nilai: String(tahun), label: String(tahun) })),
    sektor: daftarSektorAktif()
      .map((sektor) => ({ nilai: sektor.kunci, label: sektor.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    jenis: daftarJenisAktif()
      .map((jenis) => ({ nilai: jenis.kunci, label: jenis.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    statusVerifikasi: STATUS_VERIFIKASI.map((kunci) => ({
      nilai: kunci,
      label: STATUS_DOKUMEN[kunci]?.label ?? kunci,
    })),
    statusPublikasi: STATUS_PUBLIKASI.map((kunci) => ({
      nilai: kunci,
      label: STATUS_DOKUMEN[kunci]?.label ?? kunci,
    })),
    akses: TINGKAT_AKSES.map((akses) => ({
      nilai: akses.kunci,
      label: akses.nama,
    })),
  }
}
