// Lapisan service halaman Operator OPD: Menunggu Verifikasi, Dokumen
// Terverifikasi, dan Profil OPD. Semua hak akses diperiksa di service:
// pengguna hanya dapat melihat dokumen dan profil OPD miliknya sendiri.
// Penjagaan ini hanya untuk kenyamanan pengguna di front end. Backend asli
// WAJIB menegakkan aturan peran dan kepemilikan yang sama di server.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import {
  RIWAYAT_TERSIMPAN,
  riwayatStatusContoh,
} from '../mocks/verifikasiDokumen.js'
import {
  STATUS_ANTREAN_VERIFIKASI,
  STATUS_PUBLIKASI,
  STATUS_VERIFIKASI,
  ambilStatus,
} from '../constants/statusDokumen.js'
import { ambilJenisDokumen, daftarJenisAktif } from '../constants/jenisDokumen.js'
import { ambilSektor, daftarSektorAktif } from '../constants/sektor.js'
import { validasiEmail } from './masterDataService.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import {
  cariOpdMaster,
  cariPenggunaMaster,
  getNamaOpd,
  getNamaPengguna,
} from './dataMaster.js'

function cariOpdPengguna(pengguna) {
  return cariOpdMaster(pengguna?.opd)
}

function pastikanOperatorOpd(pengguna) {
  if (!pengguna || pengguna.peran !== 'opd') {
    throw new Error(
      'Akses ditolak. Halaman ini hanya dapat dibuka oleh Operator OPD.',
    )
  }
  const opd = cariOpdPengguna(pengguna)
  if (!opd) {
    throw new Error('Data OPD untuk akun Anda tidak ditemukan.')
  }
  return opd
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
    jenisNama: ambilJenisDokumen(dokumen.jenis)?.nama ?? '—',
    sektorNama: ambilSektor(dokumen.sektor)?.nama ?? '—',
  }
}

function cocokCari(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.kode,
    dokumen.jenisNama,
    dokumen.sektorNama,
    dokumen.lokasi,
    dokumen.subbidang,
    dokumen.verifikator,
    ...(dokumen.kataKunci ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

function hitungLamaMenunggu(dokumen) {
  const mulai = new Date(dokumen.tanggalDiajukan ?? dokumen.tanggalUnggah).getTime()
  if (Number.isNaN(mulai)) return 0
  return Math.max(0, Math.floor((Date.now() - mulai) / 86400000))
}

function tanggalVerifikasi(dokumen) {
  const riwayat = RIWAYAT_TERSIMPAN[dokumen.id] ?? riwayatStatusContoh(dokumen)
  const entri = riwayat.find((item) => item.aksi === 'verifikasi')
  return (
    entri?.waktu ??
    dokumen.tanggalDisetujui ??
    dokumen.tanggalPublikasi ??
    null
  )
}

/**
 * Daftar dokumen milik OPD pengguna yang sedang dalam antrean pemeriksaan:
 * Menunggu Verifikasi, Dalam Pemeriksaan, Diajukan Kembali, dan
 * Menunggu Persetujuan.
 */
export async function daftarMenungguVerifikasiOpd({
  pengguna,
  cari = '',
  status = '',
  jenis = '',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  const opd = pastikanOperatorOpd(pengguna)
  const kueri = keHurufKecil(cari)
  const statusDipilih = status
    ? STATUS_ANTREAN_VERIFIKASI.includes(status)
      ? [status]
      : []
    : STATUS_ANTREAN_VERIFIKASI

  const hasil = DOKUMEN_CONTOH.filter(
    (dokumen) =>
      dokumen.opd === opd.kunci &&
      statusDipilih.includes(dokumen.statusVerifikasi),
  )
    .map((dokumen) => ({
      ...lengkapi(dokumen),
      lamaMenungguHari: hitungLamaMenunggu(dokumen),
    }))
    .filter(
      (dokumen) =>
        cocokCari(dokumen, kueri) && (!jenis || dokumen.jenis === jenis),
    )
    .sort(
      (a, b) =>
        new Date(b.tanggalDiajukan ?? b.tanggalUnggah).getTime() -
        new Date(a.tanggalDiajukan ?? a.tanggalUnggah).getTime(),
    )

  return buatHalaman(hasil, { halaman, perHalaman })
}

export async function opsiMenungguVerifikasiOpd({ pengguna } = {}) {
  await tunda()
  pastikanOperatorOpd(pengguna)
  return {
    status: STATUS_ANTREAN_VERIFIKASI.map((kunci) => ({
      nilai: kunci,
      label: ambilStatus(kunci)?.label ?? kunci,
    })),
    jenis: daftarJenisAktif()
      .map((jenis) => ({ nilai: jenis.kunci, label: jenis.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
  }
}

/**
 * Daftar dokumen milik OPD pengguna dengan status verifikasi Terverifikasi.
 * Dokumen dapat berstatus publikasi Belum Dipublikasikan atau Dipublikasikan.
 */
export async function daftarTerverifikasiOpd({
  pengguna,
  cari = '',
  tahun = '',
  sektor = '',
  jenis = '',
  statusPublikasi = '',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  const opd = pastikanOperatorOpd(pengguna)
  const kueri = keHurufKecil(cari)

  const hasil = DOKUMEN_CONTOH.filter(
    (dokumen) =>
      dokumen.opd === opd.kunci &&
      dokumen.statusVerifikasi === 'terverifikasi' &&
      (!statusPublikasi || dokumen.statusPublikasi === statusPublikasi),
  )
    .map((dokumen) => ({
      ...lengkapi(dokumen),
      tanggalVerifikasi: tanggalVerifikasi(dokumen),
    }))
    .filter(
      (dokumen) =>
        cocokCari(dokumen, kueri) &&
        (!tahun || String(dokumen.tahun) === String(tahun)) &&
        (!sektor || dokumen.sektor === sektor) &&
        (!jenis || dokumen.jenis === jenis),
    )
    .sort(
      (a, b) =>
        (new Date(b.tanggalVerifikasi ?? 0).getTime() || 0) -
        (new Date(a.tanggalVerifikasi ?? 0).getTime() || 0),
    )

  return buatHalaman(hasil, { halaman, perHalaman })
}

export async function opsiTerverifikasiOpd({ pengguna } = {}) {
  await tunda()
  const opd = pastikanOperatorOpd(pengguna)
  const tahun = [
    ...new Set(
      DOKUMEN_CONTOH.filter(
        (dokumen) =>
          dokumen.opd === opd.kunci &&
          dokumen.statusVerifikasi === 'terverifikasi',
      ).map((dokumen) => dokumen.tahun),
    ),
  ]
    .sort((a, b) => b - a)
    .map((nilai) => ({ nilai: String(nilai), label: String(nilai) }))

  return {
    tahun,
    sektor: daftarSektorAktif()
      .map((sektor) => ({ nilai: sektor.kunci, label: sektor.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    jenis: daftarJenisAktif()
      .map((jenis) => ({ nilai: jenis.kunci, label: jenis.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    statusPublikasi: STATUS_PUBLIKASI.filter((kunci) =>
      ['belum_dipublikasikan', 'dipublikasikan'].includes(kunci),
    ).map((kunci) => ({
      nilai: kunci,
      label: ambilStatus(kunci)?.label ?? kunci,
    })),
  }
}

/**
 * Profil OPD milik pengguna Operator OPD beserta ringkasan jumlah dokumen
 * per status verifikasi.
 */
export async function ambilProfilOpd({ pengguna } = {}) {
  await tunda()
  const opd = pastikanOperatorOpd(pengguna)
  const dokumenOpd = DOKUMEN_CONTOH.filter((dokumen) => dokumen.opd === opd.kunci)

  return {
    ...salin(opd),
    deskripsi: opd.deskripsi ?? '',
    aktif: opd.aktif !== false,
    totalDokumen: dokumenOpd.length,
    jumlahPerStatus: STATUS_VERIFIKASI.map((kunci) => ({
      kunci,
      label: ambilStatus(kunci)?.label ?? kunci,
      jumlah: dokumenOpd.filter(
        (dokumen) => dokumen.statusVerifikasi === kunci,
      ).length,
    })),
  }
}

/**
 * Operator OPD memperbarui kontak penanggung jawab, email, dan deskripsi
 * OPD miliknya sendiri. Nama dan kode OPD tidak dapat diubah di sini.
 * Perubahan tercatat di activity_logs.
 */
export async function perbaruiKontakOpd({
  pengguna,
  opdKunci,
  penanggungJawab,
  email,
  deskripsi,
} = {}) {
  await tunda()
  const opd = pastikanOperatorOpd(pengguna)

  if (opdKunci && opdKunci !== opd.kunci) {
    throw new Error(
      'Anda hanya dapat melihat dan mengubah data OPD milik Anda sendiri.',
    )
  }

  const pj = String(penanggungJawab ?? '').trim()
  const emailBersih = String(email ?? '').trim().toLowerCase()
  const deskripsiBersih = String(deskripsi ?? '').trim()

  if (!pj) throw new Error('Kontak penanggung jawab wajib diisi.')
  if (!emailBersih) throw new Error('Email OPD wajib diisi.')
  if (!validasiEmail(emailBersih)) throw new Error('Format email OPD tidak valid.')
  if (deskripsiBersih.length > 500) {
    throw new Error('Deskripsi OPD maksimal 500 karakter.')
  }

  Object.assign(opd, {
    penanggungJawab: pj,
    email: emailBersih,
    deskripsi: deskripsiBersih,
  })

  catatAktivitasContoh({
    aktor: pengguna?.nama || 'Operator OPD',
    peran: 'opd',
    aksi: 'ubah_data',
    dokumenId: null,
    keterangan: `Memperbarui kontak dan profil OPD "${opd.nama}".`,
    jenisEntitas: 'opd',
    entitasId: opd.kunci,
  })
  simpanDataContoh()

  return {
    ...salin(opd),
    deskripsi: opd.deskripsi ?? '',
    aktif: opd.aktif !== false,
  }
}
