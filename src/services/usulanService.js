// Lapisan service Usulan Kajian (fitur baru, terpisah dari alur dokumen).
//
// PERHATIAN DATA PRIBADI: data usulan berisi nama dan kontak pengusul.
// Backend asli WAJIB menyimpannya dengan aman (enkripsi/akses terbatas),
// membatasi akses data kontak dan berkas surat hanya untuk Admin Balitbang,
// Super Admin, dan pengusulnya, serta tidak pernah menampilkannya di
// repository atau daftar publik.
//
// PERHATIAN BERKAS: mock hanya menyimpan METADATA berkas surat (nama, ukuran,
// tipe). Backend asli WAJIB menyimpan berkas di penyimpanan aman, memvalidasi
// ekstensi DAN tipe konten (MIME) di server, serta melayani unduhan hanya
// untuk pengguna yang berwenang (unduhan terotorisasi).
//
// Penjagaan peran di service hanya untuk front end; backend asli WAJIB
// menegakkan aturan yang sama di server.

import { USULAN_CONTOH } from '../mocks/usulan.js'
import { SEKTOR_CONTOH } from '../mocks/masterData.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import {
  ASAL_USULAN,
  STATUS_USULAN,
  URUTAN_STATUS_USULAN,
  labelStatusUsulan,
} from '../constants/statusUsulan.js'
import { keHurufKecil, salin, tunda, buatHalaman } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { getNamaOpd, cariPenggunaMaster } from './dataMaster.js'
import { aktorPengguna, pastikanAdminAlur } from './penjagaAdmin.js'
import { ambilPengaturan } from './pengaturanService.js'

// Batas panjang isian formulir usulan.
export const BATAS_USULAN = 2000
export const BATAS_PERMASALAHAN = 2000
export const BATAS_NAMA = 120
export const BATAS_KONTAK = 120
export const BATAS_INSTANSI = 150

// Nilai pilihan "Lainnya" pada daftar instansi/dinas untuk tamu.
export const INSTANSI_LAINNYA = 'lainnya'

// Perlindungan spam dasar untuk tamu (honeypot + batas kiriman).
// Backend asli WAJIB menerapkan pembatasan sesungguhnya: rate limit per IP
// dan/atau akun, verifikasi bot (captcha), dan pemantauan penyalahgunaan.
const KUNCI_KIRIM = 'mitra-hub-usulan-kirim'
export const BATAS_KIRIM_CEPAT = 3
export const JENDELA_KIRIM_MS = 10 * 60 * 1000

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function bacaWaktuKirim() {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const mentah = window.localStorage.getItem(KUNCI_KIRIM)
    const daftar = mentah ? JSON.parse(mentah) : []
    return Array.isArray(daftar) ? daftar.filter((x) => typeof x === 'number') : []
  } catch {
    return []
  }
}

function simpanWaktuKirim(daftar) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(KUNCI_KIRIM, JSON.stringify(daftar))
  } catch {
    // Abaikan bila penyimpanan tidak tersedia.
  }
}

function periksaBatasKirim() {
  const sekarang = Date.now()
  const terbaru = bacaWaktuKirim().filter(
    (waktu) => sekarang - waktu < JENDELA_KIRIM_MS,
  )
  if (terbaru.length >= BATAS_KIRIM_CEPAT) {
    throw new Error(
      'Terlalu banyak usulan dikirim dalam waktu singkat. Silakan coba lagi beberapa menit lagi.',
    )
  }
  return terbaru
}

function validasiKontak(kontak) {
  const bersih = String(kontak ?? '').trim()
  if (!bersih) return 'Email atau kontak wajib diisi.'
  if (bersih.length < 5) return 'Email atau kontak terlalu pendek.'
  if (bersih.length > BATAS_KONTAK) {
    return `Email atau kontak maksimal ${BATAS_KONTAK} karakter.`
  }
  if (bersih.includes('@')) {
    if (!POLA_EMAIL.test(bersih)) return 'Format email tidak valid.'
  } else if (bersih.replace(/\D/g, '').length < 8) {
    return 'Isi email yang valid atau nomor kontak minimal 8 angka.'
  }
  return ''
}

function buatKodeUsulan(tahun) {
  const awalan = `USL-${tahun}-`
  let nomorTerbesar = 0
  USULAN_CONTOH.forEach((usulan) => {
    if (typeof usulan.kode !== 'string' || !usulan.kode.startsWith(awalan)) return
    const angka = Number(usulan.kode.slice(awalan.length))
    if (Number.isFinite(angka) && angka > nomorTerbesar) nomorTerbesar = angka
  })
  return `${awalan}${String(nomorTerbesar + 1).padStart(4, '0')}`
}

function buatRingkasan(teks, batas = 110) {
  const bersih = String(teks ?? '').replace(/\s+/g, ' ').trim()
  if (bersih.length <= batas) return bersih
  return `${bersih.slice(0, batas).trimEnd()}…`
}

/**
 * Memvalidasi berkas surat pimpinan (satu berkas PDF).
 * Validasi ekstensi di sini hanya untuk kenyamanan UI. Backend asli WAJIB
 * memvalidasi ekstensi DAN tipe konten (MIME) berkas di server.
 */
function normalisasiSurat(surat, pengaturan) {
  if (!surat) return null
  const nama = String(surat.nama ?? surat.name ?? '').trim()
  const ukuran = Number(surat.ukuran ?? surat.size ?? 0)
  const tipe = String(surat.tipe ?? surat.type ?? '').trim().toLowerCase()
  if (!nama) throw new Error('Nama berkas surat tidak valid.')
  const ekstensi = nama.includes('.') ? nama.split('.').pop().toLowerCase() : ''
  if (ekstensi !== 'pdf') {
    throw new Error('Surat dari pimpinan harus berupa berkas PDF.')
  }
  if (tipe && tipe !== 'application/pdf') {
    throw new Error('Tipe berkas surat harus PDF (application/pdf).')
  }
  if (!Number.isFinite(ukuran) || ukuran <= 0) {
    throw new Error('Ukuran berkas surat tidak valid.')
  }
  const batas = Number(pengaturan?.ukuranMaksMB) || 25
  if (ukuran > batas * 1024 * 1024) {
    throw new Error(`Ukuran surat melebihi batas ${batas} MB.`)
  }
  // Hanya metadata yang disimpan di mock; berkas asli wajib disimpan backend
  // di penyimpanan aman dengan unduhan terotorisasi.
  return { nama, ukuran, tipe: 'application/pdf' }
}

function validasiIsianTeks({ usulan, permasalahan, sektor, setujuPrivasi }) {
  const usulanBersih = String(usulan ?? '').trim()
  const permasalahanBersih = String(permasalahan ?? '').trim()
  if (!usulanBersih) throw new Error('Isi usulan wajib diisi.')
  if (usulanBersih.length > BATAS_USULAN) {
    throw new Error(`Isi usulan maksimal ${BATAS_USULAN} karakter.`)
  }
  if (!permasalahanBersih) throw new Error('Permasalahan wajib diisi.')
  if (permasalahanBersih.length > BATAS_PERMASALAHAN) {
    throw new Error(`Permasalahan maksimal ${BATAS_PERMASALAHAN} karakter.`)
  }
  const sektorBersih = String(sektor ?? '').trim()
  if (sektorBersih) {
    const sektorMaster = SEKTOR_CONTOH.find((item) => item.kunci === sektorBersih)
    if (!sektorMaster || sektorMaster.aktif === false) {
      throw new Error('Sektor yang dipilih tidak tersedia.')
    }
  }
  if (!setujuPrivasi) {
    throw new Error(
      'Centang pernyataan "Data saya boleh digunakan untuk menindaklanjuti usulan ini."',
    )
  }
  return { usulanBersih, permasalahanBersih, sektorBersih }
}

function resolveInstansiTamu(instansi, instansiLain) {
  const pilihan = String(instansi ?? '').trim()
  if (!pilihan) throw new Error('Instansi atau dinas terkait wajib dipilih.')
  if (pilihan === INSTANSI_LAINNYA) {
    const manual = String(instansiLain ?? '').trim()
    if (!manual) {
      throw new Error('Nama instansi atau dinas wajib diisi bila memilih Lainnya.')
    }
    if (manual.length > BATAS_INSTANSI) {
      throw new Error(`Instansi atau dinas maksimal ${BATAS_INSTANSI} karakter.`)
    }
    return { instansi: manual, instansiKunci: '' }
  }
  const opd = OPD_CONTOH.find(
    (item) => item.kunci === pilihan && item.aktif !== false,
  )
  if (!opd) throw new Error('Instansi atau dinas yang dipilih tidak tersedia.')
  return { instansi: opd.nama, instansiKunci: opd.kunci }
}

function pastikanOperatorOpd(pengguna, konteks = 'halaman ini') {
  if (!pengguna) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }
  if (pengguna.peran !== 'opd') {
    throw new Error(
      `Akses ditolak. Hanya Operator OPD yang dapat mengakses ${konteks}.`,
    )
  }
  const master = cariPenggunaMaster(pengguna.email ?? pengguna.nama)
  const kunciOpd = master?.opd ?? pengguna.opd ?? null
  if (!kunciOpd) {
    throw new Error('Akun Operator OPD belum terhubung ke data OPD.')
  }
  const namaOpd = getNamaOpd(kunciOpd)
  if (!namaOpd) {
    throw new Error('Data OPD akun tidak ditemukan.')
  }
  return {
    aktor: master?.nama ?? pengguna.nama ?? 'Operator OPD',
    aktorId: master?.email ?? pengguna.email ?? null,
    email: master?.email ?? pengguna.email ?? '',
    kunciOpd,
    namaOpd,
  }
}

function rakitUsulan({
  kode,
  nama,
  kontak,
  instansi,
  instansiKunci,
  asal,
  pembuatId,
  opdPengusul,
  data,
  surat,
  sekarang,
}) {
  const waktu = sekarang.toISOString()
  return {
    id: `usl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kode,
    nama,
    kontak,
    instansi,
    instansiKunci,
    asal,
    pembuatId: pembuatId ?? null,
    opdPengusul: opdPengusul ?? null,
    usulan: data.usulanBersih,
    permasalahan: data.permasalahanBersih,
    sektor: data.sektorBersih,
    surat: surat ?? null,
    persetujuanData: true,
    status: 'baru',
    opdTujuan: '',
    tanggalKirim: waktu,
    tanggalDiperbarui: waktu,
    riwayat: [
      {
        status: 'baru',
        catatan: '',
        waktu,
        oleh: nama,
        olehId: pembuatId ?? null,
      },
    ],
  }
}

function lengkapiUsulan(usulan) {
  const sektor = SEKTOR_CONTOH.find((item) => item.kunci === usulan.sektor)
  return {
    ...salin(usulan),
    ringkasan: buatRingkasan(usulan.usulan),
    sektorNama: sektor?.nama ?? '—',
    opdTujuanNama: usulan.opdTujuan ? getNamaOpd(usulan.opdTujuan) : null,
    asalLabel: ASAL_USULAN[usulan.asal] ?? usulan.asal ?? '—',
    statusLabel: labelStatusUsulan(usulan.status),
    bisaDiubah: usulan.asal === 'opd' && usulan.status === 'baru',
    riwayat: (usulan.riwayat ?? []).map((entri) => ({
      ...entri,
      statusLabel: labelStatusUsulan(entri.status),
    })),
  }
}

// ---------------------------------------------------------------------------
// Sisi tamu (tanpa login)
// ---------------------------------------------------------------------------

/**
 * Mengirim usulan baru dari tamu.
 * Field `jebakan` adalah kolom honeypot; bila terisi, usulan ditolak.
 */
export async function kirimUsulan({
  nama,
  kontak,
  instansi = '',
  instansiLain = '',
  usulan,
  permasalahan,
  sektor = '',
  surat = null,
  setujuPrivasi = false,
  jebakan = '',
} = {}) {
  await tunda()

  // Honeypot: bot biasanya mengisi kolom tersembunyi. Tolak tanpa menyimpan.
  if (String(jebakan ?? '').trim()) {
    throw new Error('Usulan tidak dapat dikirim.')
  }

  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama pengusul wajib diisi.')
  if (namaBersih.length > BATAS_NAMA) {
    throw new Error(`Nama pengusul maksimal ${BATAS_NAMA} karakter.`)
  }

  const kontakBersih = String(kontak ?? '').trim()
  const galatKontak = validasiKontak(kontakBersih)
  if (galatKontak) throw new Error(galatKontak)

  const instansiHasil = resolveInstansiTamu(instansi, instansiLain)
  const data = validasiIsianTeks({ usulan, permasalahan, sektor, setujuPrivasi })
  const pengaturan = await ambilPengaturan()
  const suratBersih = normalisasiSurat(surat, pengaturan)

  // Batas jumlah kiriman dalam waktu singkat.
  const waktuKirim = periksaBatasKirim()

  const sekarang = new Date()
  const kode = buatKodeUsulan(sekarang.getFullYear())
  const usulanBaru = rakitUsulan({
    kode,
    nama: namaBersih,
    kontak: kontakBersih,
    instansi: instansiHasil.instansi,
    instansiKunci: instansiHasil.instansiKunci,
    asal: 'tamu',
    pembuatId: null,
    opdPengusul: null,
    data,
    surat: suratBersih,
    sekarang,
  })

  USULAN_CONTOH.unshift(usulanBaru)
  simpanWaktuKirim([...waktuKirim, sekarang.getTime()])

  // Catat di activity_logs (tanpa data kontak).
  catatAktivitasContoh({
    aktor: namaBersih,
    aktorId: null,
    peran: 'tamu',
    aksi: 'usulan_baru',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulanBaru.id,
    keterangan: `Usulan kajian baru ${kode} diterima dari tamu.`,
  })

  simpanDataContoh()

  return { kode }
}

/**
 * Cek status usulan untuk tamu. Hanya usulan yang cocok dengan kode DAN
 * kontak yang sama yang dikembalikan. Tidak mengembalikan data pengusul lain,
 * tidak membuka daftar usulan, dan tidak mengembalikan kontak atau surat.
 */
export async function cekStatusUsulan({ kode, kontak } = {}) {
  await tunda()
  const kodeBersih = String(kode ?? '').trim().toUpperCase()
  const kontakBersih = keHurufKecil(kontak)

  if (!kodeBersih) throw new Error('Kode usulan wajib diisi.')
  if (!kontakBersih) throw new Error('Email atau kontak wajib diisi.')

  const usulan = USULAN_CONTOH.find(
    (item) =>
      String(item.kode ?? '').toUpperCase() === kodeBersih &&
      keHurufKecil(item.kontak) === kontakBersih,
  )
  if (!usulan) {
    throw new Error(
      'Kode usulan atau kontak tidak cocok. Periksa kembali data yang Anda masukkan.',
    )
  }

  const sektor = SEKTOR_CONTOH.find((item) => item.kunci === usulan.sektor)
  return {
    kode: usulan.kode,
    ringkasan: buatRingkasan(usulan.usulan, 160),
    sektorNama: sektor?.nama ?? null,
    opdTujuanNama: usulan.opdTujuan ? getNamaOpd(usulan.opdTujuan) : null,
    status: usulan.status,
    tanggalKirim: usulan.tanggalKirim,
    tanggalDiperbarui: usulan.tanggalDiperbarui,
    riwayat: (usulan.riwayat ?? [])
      .filter((entri) => entri.status !== 'baru' || entri.catatan)
      .map((entri) => ({
        status: entri.status,
        catatan: entri.catatan ?? '',
        waktu: entri.waktu,
      })),
  }
}

// ---------------------------------------------------------------------------
// Sisi Operator OPD
// ---------------------------------------------------------------------------

/**
 * Daftar usulan milik OPD pengguna yang sedang masuk.
 * Hanya usulan dengan asal Operator OPD dari OPD yang sama yang dikembalikan.
 */
export async function daftarUsulanOpd({ pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Saya')
  return USULAN_CONTOH.filter(
    (item) => item.asal === 'opd' && item.opdPengusul === akun.kunciOpd,
  )
    .map(lengkapiUsulan)
    .sort((a, b) => new Date(b.tanggalKirim) - new Date(a.tanggalKirim))
}

/**
 * Detail usulan milik OPD sendiri, dipakai untuk mengisi ulang formulir ubah.
 * Mengembalikan null bila usulan bukan milik OPD pengguna.
 */
export async function detailUsulanOpd(id, { pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Saya')
  const usulan = USULAN_CONTOH.find(
    (item) =>
      item.id === id &&
      item.asal === 'opd' &&
      item.opdPengusul === akun.kunciOpd,
  )
  return usulan ? lengkapiUsulan(usulan) : null
}

/**
 * Mengajukan usulan dari Operator OPD. Nama, kontak, dan instansi diambil
 * otomatis dari akun dan OPD pengguna (tidak dapat diubah dari formulir).
 */
export async function kirimUsulanOpd(data = {}, { pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Saya')
  if (String(data.jebakan ?? '').trim()) {
    throw new Error('Usulan tidak dapat dikirim.')
  }
  const isian = validasiIsianTeks(data)
  const pengaturan = await ambilPengaturan()
  const suratBersih = normalisasiSurat(data.surat, pengaturan)

  const sekarang = new Date()
  const kode = buatKodeUsulan(sekarang.getFullYear())
  const usulanBaru = rakitUsulan({
    kode,
    nama: akun.aktor,
    kontak: akun.email,
    instansi: akun.namaOpd,
    instansiKunci: akun.kunciOpd,
    asal: 'opd',
    pembuatId: akun.aktorId,
    opdPengusul: akun.kunciOpd,
    data: isian,
    surat: suratBersih,
    sekarang,
  })

  USULAN_CONTOH.unshift(usulanBaru)

  catatAktivitasContoh({
    aktor: akun.aktor,
    aktorId: akun.aktorId,
    peran: 'opd',
    aksi: 'usulan_baru',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulanBaru.id,
    keterangan: `Usulan kajian baru ${kode} diajukan Operator OPD ${akun.namaOpd}.`,
  })

  simpanDataContoh()
  return { id: usulanBaru.id, kode }
}

/**
 * Mengubah usulan milik OPD sendiri. Hanya boleh saat status masih Baru.
 */
export async function ubahUsulanOpd(id, data = {}, { pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Saya')
  const usulan = USULAN_CONTOH.find(
    (item) =>
      item.id === id &&
      item.asal === 'opd' &&
      item.opdPengusul === akun.kunciOpd,
  )
  if (!usulan) {
    throw new Error('Usulan tidak ditemukan atau bukan milik OPD Anda.')
  }
  if (usulan.status !== 'baru') {
    throw new Error('Usulan yang sudah ditinjau tidak dapat diubah.')
  }

  const isian = validasiIsianTeks(data)
  const pengaturan = await ambilPengaturan()
  const suratBersih = normalisasiSurat(data.surat, pengaturan)

  usulan.usulan = isian.usulanBersih
  usulan.permasalahan = isian.permasalahanBersih
  usulan.sektor = isian.sektorBersih
  usulan.surat = suratBersih
  // Identitas pengusul selalu mengikuti akun dan OPD.
  usulan.nama = akun.aktor
  usulan.kontak = akun.email
  usulan.instansi = akun.namaOpd
  usulan.instansiKunci = akun.kunciOpd
  usulan.persetujuanData = true
  usulan.tanggalDiperbarui = new Date().toISOString()

  catatAktivitasContoh({
    aktor: akun.aktor,
    aktorId: akun.aktorId,
    peran: 'opd',
    aksi: 'ubah_usulan',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan: `Operator OPD ${akun.namaOpd} mengubah usulan kajian ${usulan.kode}.`,
  })

  simpanDataContoh()
  return { id: usulan.id, kode: usulan.kode }
}

/**
 * Membatalkan usulan milik OPD sendiri. Hanya boleh saat status masih Baru.
 * Usulan dihapus dari daftar karena status batal bukan bagian dari status
 * terpusat usulan.
 */
export async function batalkanUsulanOpd(id, { pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Saya')
  const indeks = USULAN_CONTOH.findIndex(
    (item) =>
      item.id === id &&
      item.asal === 'opd' &&
      item.opdPengusul === akun.kunciOpd,
  )
  if (indeks === -1) {
    throw new Error('Usulan tidak ditemukan atau bukan milik OPD Anda.')
  }
  const usulan = USULAN_CONTOH[indeks]
  if (usulan.status !== 'baru') {
    throw new Error('Usulan yang sudah ditinjau tidak dapat dibatalkan.')
  }

  USULAN_CONTOH.splice(indeks, 1)
  catatAktivitasContoh({
    aktor: akun.aktor,
    aktorId: akun.aktorId,
    peran: 'opd',
    aksi: 'batalkan_usulan',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan: `Operator OPD ${akun.namaOpd} membatalkan usulan kajian ${usulan.kode}.`,
  })
  simpanDataContoh()
  return { kode: usulan.kode }
}

// ---------------------------------------------------------------------------
// Sisi Admin Balitbang dan Super Admin
// ---------------------------------------------------------------------------

function cocokTanggal(usulan, dari, sampai) {
  if (!dari && !sampai) return true
  const waktu = new Date(usulan.tanggalKirim).getTime()
  if (Number.isNaN(waktu)) return false
  if (dari) {
    const awal = new Date(`${dari}T00:00:00`).getTime()
    if (Number.isNaN(awal) || waktu < awal) return false
  }
  if (sampai) {
    const akhir = new Date(`${sampai}T23:59:59.999`).getTime()
    if (Number.isNaN(akhir) || waktu > akhir) return false
  }
  return true
}

/**
 * Daftar usulan masuk untuk Admin Balitbang dan Super Admin.
 * Filter: pencarian, status, asal, instansi, rentang tanggal.
 */
export async function daftarUsulan({
  pengguna,
  cari = '',
  status = '',
  asal = '',
  instansi = '',
  dari = '',
  sampai = '',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')
  const kueri = keHurufKecil(cari)

  const hasil = USULAN_CONTOH.map(lengkapiUsulan)
    .filter((usulan) => {
      if (status && usulan.status !== status) return false
      if (asal && usulan.asal !== asal) return false
      if (instansi && usulan.instansi !== instansi) return false
      if (!cocokTanggal(usulan, dari, sampai)) return false
      if (!kueri) return true
      const teks = [
        usulan.kode,
        usulan.usulan,
        usulan.permasalahan,
        usulan.nama,
        usulan.instansi,
        usulan.kontak,
        usulan.sektorNama,
        usulan.asalLabel,
        usulan.opdTujuanNama,
      ]
        .join(' ')
        .toLowerCase()
      return teks.includes(kueri)
    })
    .sort((a, b) => new Date(b.tanggalKirim) - new Date(a.tanggalKirim))

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Pilihan filter halaman Usulan Masuk.
 */
export async function opsiUsulan({ pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')
  const instansi = [
    ...new Set(
      USULAN_CONTOH.map((item) => String(item.instansi ?? '').trim()).filter(
        Boolean,
      ),
    ),
  ]
    .sort((a, b) => a.localeCompare(b, 'id'))
    .map((nama) => ({ nilai: nama, label: nama }))

  return {
    status: URUTAN_STATUS_USULAN.map((kunci) => ({
      nilai: kunci,
      label: STATUS_USULAN[kunci].label,
    })),
    asal: Object.entries(ASAL_USULAN).map(([kunci, label]) => ({
      nilai: kunci,
      label,
    })),
    instansi,
  }
}

/**
 * Pilihan OPD tujuan untuk meneruskan usulan.
 */
export async function opsiOpdTujuanUsulan({ pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')
  return OPD_CONTOH.filter((item) => item.aktif !== false)
    .map((item) => ({ nilai: item.kunci, label: item.nama }))
    .sort((a, b) => a.label.localeCompare(b.label, 'id'))
}

/**
 * Detail satu usulan, termasuk data kontak pengusul dan metadata surat.
 * Hanya untuk Admin Balitbang dan Super Admin.
 */
export async function detailUsulan(id, { pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')
  const usulan = USULAN_CONTOH.find((item) => item.id === id)
  if (!usulan) return null
  return lengkapiUsulan(usulan)
}

/**
 * Mengambil metadata surat pimpinan untuk diunduh admin.
 * Hanya Admin Balitbang dan Super Admin yang boleh mengunduh surat.
 * Pada prototipe berkas tidak disimpan; backend asli WAJIB melayani unduhan
 * dari penyimpanan aman dengan otorisasi.
 */
export async function unduhSuratUsulan(id, { pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')
  const usulan = USULAN_CONTOH.find((item) => item.id === id)
  if (!usulan) throw new Error('Usulan tidak ditemukan.')
  if (!usulan.surat) {
    throw new Error('Usulan ini tidak memiliki surat pimpinan.')
  }
  return { ...salin(usulan.surat), kode: usulan.kode }
}

/**
 * Mengubah status usulan disertai catatan tanggapan yang terlihat pengusul.
 * Bila status Diteruskan ke OPD, OPD tujuan wajib dipilih.
 */
export async function tanggapiUsulan(
  id,
  { status, catatan, opdTujuan = '' } = {},
  { pengguna } = {},
) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')

  const usulan = USULAN_CONTOH.find((item) => item.id === id)
  if (!usulan) throw new Error('Usulan tidak ditemukan.')

  if (!status || !STATUS_USULAN[status]) {
    throw new Error('Status usulan tidak valid.')
  }

  const catatanBersih = String(catatan ?? '').trim()
  if (!catatanBersih) {
    throw new Error('Catatan tanggapan wajib diisi karena akan terlihat oleh pengusul.')
  }
  if (catatanBersih.length < 5) {
    throw new Error('Catatan tanggapan minimal 5 karakter.')
  }
  if (catatanBersih.length > BATAS_PERMASALAHAN) {
    throw new Error(`Catatan tanggapan maksimal ${BATAS_PERMASALAHAN} karakter.`)
  }

  let opdBersih = ''
  if (status === 'diteruskan') {
    opdBersih = String(opdTujuan ?? '').trim()
    if (!opdBersih) throw new Error('OPD tujuan wajib dipilih untuk meneruskan usulan.')
    const opdMaster = OPD_CONTOH.find((item) => item.kunci === opdBersih)
    if (!opdMaster || opdMaster.aktif === false) {
      throw new Error('OPD tujuan tidak tersedia.')
    }
  }

  const statusLama = usulan.status
  const { aktor, aktorId, peran } = aktorPengguna(pengguna)
  const waktu = new Date().toISOString()

  usulan.status = status
  if (status === 'diteruskan') {
    usulan.opdTujuan = opdBersih
  }
  usulan.tanggalDiperbarui = waktu
  usulan.riwayat = usulan.riwayat ?? []
  usulan.riwayat.push({
    status,
    catatan: catatanBersih,
    waktu,
    oleh: aktor,
    olehId: aktorId,
  })

  const namaOpd = opdBersih ? getNamaOpd(opdBersih) : ''
  const keterangan =
    `Mengubah status usulan ${usulan.kode} dari "${labelStatusUsulan(statusLama)}" ` +
    `menjadi "${labelStatusUsulan(status)}"` +
    (namaOpd ? ` (diteruskan ke ${namaOpd})` : '') +
    `. Catatan tanggapan: ${catatanBersih}`

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi: 'tanggapi_usulan',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan,
  })

  simpanDataContoh()
  return lengkapiUsulan(usulan)
}
