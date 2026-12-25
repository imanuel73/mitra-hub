// Lapisan service Usulan Kajian (fitur terpisah dari alur dokumen).
//
// PERHATIAN DATA PRIBADI: data usulan berisi nama dan kontak pengusul.
// Backend asli WAJIB menyimpannya dengan aman (enkripsi/akses terbatas),
// membatasi akses data kontak dan berkas surat hanya untuk Admin Balitbang,
// Super Admin, dan pengusulnya, serta tidak pernah menampilkannya di
// repository atau daftar publik. Kontak pengusul tidak boleh dikembalikan
// kepada Operator OPD.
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
  STATUS_AKHIR_USULAN,
  REKOMENDASI_OPD,
  REKOMENDASI_WAJIB_ALASAN,
  statusUsulanFinal,
  labelStatusUsulan,
  labelRekomendasiOpd,
} from '../constants/statusUsulan.js'
import { keHurufKecil, salin, tunda, buatHalaman } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { simpanBerkas } from './penyimpananBerkas.js'
import { getNamaOpd, cariPenggunaMaster } from './dataMaster.js'
import { aktorPengguna, pastikanAdminAlur } from './penjagaAdmin.js'
import { ambilPengaturan } from './pengaturanService.js'
import { ringkasTeks } from './notifikasiService.js'
import {
  catatNotifikasi,
  penerimaAdmin,
  penerimaOpd,
  penerimaPengguna,
} from './notifikasiService.js'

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

// Pesan yang sama untuk kode salah maupun nama salah, agar tamu tidak dapat
// menebak data mana yang keliru.
export const PESAN_USULAN_TIDAK_DITEMUKAN =
  'Usulan tidak ditemukan. Periksa kode dan nama pengusul'

// Batas percobaan cek status untuk tamu.
// Backend asli WAJIB membatasi percobaan per alamat IP (bukan hanya per
// peramban) dan mencatat percobaan yang gagal, karena pembatasan di
// localStorage hanya dapat dihapus oleh pengguna.
const KUNCI_PERCOBAAN_CEK = 'mitra-hub-usulan-cek-status'
export const BATAS_PERCOBAAN_CEK = 5
export const LAMA_KUNCI_CEK_MS = 5 * 60 * 1000

// Huruf dan angka acak untuk kode usulan; karakter mirip (0/O, 1/I) dibuang
// agar mudah dibaca. Backend asli WAJIB memakai pembangkit acak yang aman
// (CSPRNG) di server dan memastikan kode unik.
const HURUF_KODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const PANJANG_ACAK_KODE = 6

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

function bacaPercobaanCek() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { gagal: 0, kunciSampai: 0 }
  }
  try {
    const mentah = window.localStorage.getItem(KUNCI_PERCOBAAN_CEK)
    const data = mentah ? JSON.parse(mentah) : null
    const gagal = Number(data?.gagal)
    const kunciSampai = Number(data?.kunciSampai)
    return {
      gagal: Number.isFinite(gagal) && gagal > 0 ? gagal : 0,
      kunciSampai: Number.isFinite(kunciSampai) && kunciSampai > 0 ? kunciSampai : 0,
    }
  } catch {
    return { gagal: 0, kunciSampai: 0 }
  }
}

function simpanPercobaanCek(data) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.setItem(KUNCI_PERCOBAAN_CEK, JSON.stringify(data))
  } catch {
    // Abaikan bila penyimpanan tidak tersedia.
  }
}

function periksaKunciCek() {
  const sekarang = Date.now()
  const data = bacaPercobaanCek()
  if (data.kunciSampai > sekarang) {
    const sisaMenit = Math.max(1, Math.ceil((data.kunciSampai - sekarang) / 60000))
    throw new Error(
      `Terlalu banyak percobaan yang salah. Silakan coba lagi dalam ${sisaMenit} menit.`,
    )
  }
  // Kunci sudah berakhir: mulai hitungan baru.
  if (data.kunciSampai && data.kunciSampai <= sekarang) {
    simpanPercobaanCek({ gagal: 0, kunciSampai: 0 })
  }
}

function catatPercobaanSalahCek() {
  const sekarang = Date.now()
  const data = bacaPercobaanCek()
  const gagal = data.gagal + 1
  if (gagal >= BATAS_PERCOBAAN_CEK) {
    simpanPercobaanCek({ gagal: 0, kunciSampai: sekarang + LAMA_KUNCI_CEK_MS })
    const menit = Math.round(LAMA_KUNCI_CEK_MS / 60000)
    return `Terlalu banyak percobaan yang salah. Silakan coba lagi dalam ${menit} menit.`
  }
  simpanPercobaanCek({ gagal, kunciSampai: 0 })
  return PESAN_USULAN_TIDAK_DITEMUKAN
}

function resetPercobaanCek() {
  simpanPercobaanCek({ gagal: 0, kunciSampai: 0 })
}

// Nama pengusul dicocokkan tanpa peka huruf besar-kecil dan mengabaikan
// spasi berlebih (awal, akhir, dan ganda di tengah).
function normalisasiNama(nama) {
  return String(nama ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('id-ID')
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

function acakKodePanjang(panjang) {
  const hasil = []
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const angka = new Uint32Array(panjang)
    globalThis.crypto.getRandomValues(angka)
    for (let i = 0; i < panjang; i += 1) {
      hasil.push(HURUF_KODE[angka[i] % HURUF_KODE.length])
    }
    return hasil.join('')
  }
  for (let i = 0; i < panjang; i += 1) {
    hasil.push(HURUF_KODE[Math.floor(Math.random() * HURUF_KODE.length)])
  }
  return hasil.join('')
}

function buatKodeUsulan(tahun) {
  const awalan = `USL-${tahun}-`
  for (let percobaan = 0; percobaan < 20; percobaan += 1) {
    const kode = `${awalan}${acakKodePanjang(PANJANG_ACAK_KODE)}`
    if (!USULAN_CONTOH.some((item) => item.kode === kode)) return kode
  }
  // Cadangan bila tabrakan berulang (sangat jarang).
  return `${awalan}${acakKodePanjang(PANJANG_ACAK_KODE + 2)}`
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
  // Hanya metadata yang disimpan di dokumen usulan; berkas asli disimpan
  // di IndexedDB (file_id) oleh siapkanSurat. Backend asli wajib menyimpan
  // berkas di penyimpanan aman dengan unduhan terotorisasi.
  return { nama, ukuran, tipe: 'application/pdf' }
}

function ambilBlobSurat(surat) {
  if (!surat || typeof Blob === 'undefined') return null
  if (surat instanceof Blob) return surat
  if (surat.berkas instanceof Blob) return surat.berkas
  return null
}

/**
 * Menyimpan berkas surat pimpinan (bila dikirim sebagai File/Blob) ke
 * IndexedDB dan menambahkan file_id pada metadata surat. Backend asli WAJIB
 * memakai penyimpanan aman, bukan penyimpanan peramban.
 */
async function siapkanSurat(surat, pengaturan) {
  const meta = normalisasiSurat(surat, pengaturan)
  if (!meta) return null
  const blob = ambilBlobSurat(surat)
  if (blob) {
    const file_id = await simpanBerkas(blob, {
      nama: meta.nama,
      tipe: meta.tipe,
    })
    return { ...meta, ukuran: Number(blob.size) || meta.ukuran, file_id }
  }
  const fileId = surat?.file_id ?? surat?.fileId ?? null
  return fileId ? { ...meta, file_id: fileId } : meta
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
    tanggalDiteruskan: null,
    tanggalKirim: waktu,
    tanggalDiperbarui: waktu,
    rekomendasiOpd: '',
    alasanRekomendasi: '',
    tanggapanOpd: null,
    tanggapanAkhir: null,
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
    rekomendasiOpd: usulan.rekomendasiOpd ?? '',
    rekomendasiOpdLabel: usulan.rekomendasiOpd
      ? labelRekomendasiOpd(usulan.rekomendasiOpd)
      : '',
    alasanRekomendasi: usulan.alasanRekomendasi ?? '',
    tanggalDiteruskan: usulan.tanggalDiteruskan ?? null,
    tanggapanOpd: usulan.tanggapanOpd ?? null,
    tanggapanAkhir: usulan.tanggapanAkhir ?? null,
    ditutup: statusUsulanFinal(usulan.status),
    bisaDiubah: usulan.asal === 'opd' && usulan.status === 'baru',
    riwayat: (usulan.riwayat ?? []).map((entri) => ({
      ...entri,
      statusLabel: labelStatusUsulan(entri.status),
    })),
  }
}

// Versi untuk Operator OPD: kontak dan id pembuat (email) pengusul tidak
// pernah dikirim ke tampilan OPD. Penjagaan ini wajib juga di backend asli.
function lengkapiUsulanUntukOpd(usulan) {
  const hasil = lengkapiUsulan(usulan)
  delete hasil.kontak
  delete hasil.pembuatId
  return hasil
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
  const suratBersih = await siapkanSurat(surat, pengaturan)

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

  catatNotifikasi({
    penerima: penerimaAdmin(),
    jenis: 'usulan_baru',
    judul: 'Usulan kajian baru',
    pesan: `Usulan kajian baru ${kode} dari tamu diterima dan menunggu peninjauan.`,
    tautan: `/balitbang/usulan/${usulanBaru.id}`,
    aktorId: null,
  })

  simpanDataContoh()

  return { kode }
}

/**
 * Cek status usulan untuk tamu memakai KODE USULAN + NAMA PENGUSUL.
 * Nama tidak peka huruf besar-kecil dan mengabaikan spasi berlebih.
 * Hanya mengembalikan kode, tanggal, status, dan tanggapan akhir Balitbang.
 * Isi usulan, permasalahan, kontak, berkas, dan tanggapan OPD tidak pernah
 * dikembalikan ke tamu.
 */
export async function cekStatusUsulan({ kode, nama } = {}) {
  await tunda()

  // Backend asli WAJIB membatasi percobaan ini per alamat IP di server.
  periksaKunciCek()

  const kodeBersih = String(kode ?? '').trim().toUpperCase()
  const namaBersih = normalisasiNama(nama)

  if (!kodeBersih) throw new Error('Kode usulan wajib diisi.')
  if (!namaBersih) throw new Error('Nama pengusul wajib diisi.')

  const usulan = USULAN_CONTOH.find(
    (item) =>
      String(item.kode ?? '').toUpperCase() === kodeBersih &&
      normalisasiNama(item.nama) === namaBersih,
  )
  if (!usulan) {
    // Pesan sama untuk kode salah maupun nama salah.
    throw new Error(catatPercobaanSalahCek())
  }

  resetPercobaanCek()

  const akhir = usulan.tanggapanAkhir
  return {
    kode: usulan.kode,
    tanggalKirim: usulan.tanggalKirim,
    status: usulan.status,
    statusLabel: labelStatusUsulan(usulan.status),
    tanggapanAkhir: akhir
      ? {
          teks: String(akhir.teks ?? ''),
          status: akhir.status ?? usulan.status,
          statusLabel: labelStatusUsulan(akhir.status ?? usulan.status),
          waktu: akhir.waktu ?? null,
        }
      : null,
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
    .map(lengkapiUsulanUntukOpd)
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
  return usulan ? lengkapiUsulanUntukOpd(usulan) : null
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
  const suratBersih = await siapkanSurat(data.surat, pengaturan)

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

  catatNotifikasi({
    penerima: penerimaAdmin(),
    jenis: 'usulan_baru',
    judul: 'Usulan kajian baru',
    pesan: `Usulan kajian baru ${kode} diajukan oleh ${akun.namaOpd}.`,
    tautan: `/balitbang/usulan/${usulanBaru.id}`,
    aktorId: akun.aktorId,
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
  const suratBersih = await siapkanSurat(data.surat, pengaturan)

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

/**
 * Daftar usulan yang diteruskan Admin kepada OPD pengguna.
 * Hanya usulan dengan OPD tujuan sama dengan OPD pengguna yang dikembalikan.
 * Kontak pengusul tidak disertakan.
 */
export async function daftarUsulanDiteruskanOpd({ pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Diteruskan')
  return USULAN_CONTOH.filter(
    (item) =>
      item.opdTujuan === akun.kunciOpd && item.status !== 'baru' && item.status !== 'ditinjau',
  )
    .sort((a, b) => {
      const aDiteruskan = new Date(a.tanggalDiteruskan ?? a.tanggalDiperbarui ?? a.tanggalKirim).getTime()
      const bDiteruskan = new Date(b.tanggalDiteruskan ?? b.tanggalDiperbarui ?? b.tanggalKirim).getTime()
      return bDiteruskan - aDiteruskan
    })
    .map((usulan) => {
      const hasil = lengkapiUsulanUntukOpd(usulan)
      hasil.catatanPenerusan = ambilCatatanPenerusanTerakhir(usulan)
      return hasil
    })
}

function ambilRiwayatPenerusan(usulan) {
  return (usulan.riwayat ?? [])
    .filter((entri) => entri.status === 'diteruskan' && entri.catatan)
    .map((entri) => ({
      catatan: entri.catatan,
      waktu: entri.waktu,
      oleh: entri.oleh ?? 'Admin Balitbang',
    }))
}

function ambilCatatanPenerusanTerakhir(usulan) {
  const daftar = ambilRiwayatPenerusan(usulan)
  return daftar.length > 0 ? daftar[daftar.length - 1] : null
}

/**
 * Detail usulan yang diteruskan kepada OPD pengguna.
 * Mengembalikan null bila usulan tidak ditujukan ke OPD pengguna.
 * Data yang dikembalikan tidak berisi kontak pengusul.
 */
export async function detailUsulanDiteruskanOpd(id, { pengguna } = {}) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Diteruskan')
  const usulan = USULAN_CONTOH.find(
    (item) => item.id === id && item.opdTujuan === akun.kunciOpd,
  )
  if (!usulan) return null
  const hasil = lengkapiUsulanUntukOpd(usulan)
  delete hasil.riwayat
  hasil.bisaDitanggapi = !statusUsulanFinal(usulan.status)
  hasil.riwayatPenerusan = ambilRiwayatPenerusan(usulan)
  hasil.catatanPenerusan = ambilCatatanPenerusanTerakhir(usulan)
  return hasil
}

/**
 * Operator OPD memberi atau mengubah tanggapan usulan yang diteruskan
 * kepada OPD-nya. Dapat diubah selama Admin belum menutup usulan.
 * Status berubah menjadi Ditanggapi OPD; riwayat dan activity_logs dicatat.
 */
export async function tanggapiUsulanOpd(
  id,
  { teks, rekomendasi = '', alasan = '' } = {},
  { pengguna } = {},
) {
  await tunda()
  const akun = pastikanOperatorOpd(pengguna, 'Usulan Diteruskan')
  const usulan = USULAN_CONTOH.find(
    (item) => item.id === id && item.opdTujuan === akun.kunciOpd,
  )
  if (!usulan) {
    throw new Error('Usulan tidak ditemukan atau bukan ditujukan ke OPD Anda.')
  }
  if (statusUsulanFinal(usulan.status)) {
    throw new Error('Usulan sudah ditutup oleh Admin Balitbang dan tidak dapat ditanggapi lagi.')
  }

  const teksBersih = String(teks ?? '').trim()
  if (!teksBersih) throw new Error('Teks tanggapan wajib diisi.')
  if (teksBersih.length > BATAS_PERMASALAHAN) {
    throw new Error(`Teks tanggapan maksimal ${BATAS_PERMASALAHAN} karakter.`)
  }

  const rekomendasiBersih = String(rekomendasi ?? '').trim()
  if (!rekomendasiBersih || !REKOMENDASI_OPD[rekomendasiBersih]) {
    throw new Error('Rekomendasi wajib dipilih.')
  }

  const alasanBersih = String(alasan ?? '').trim()
  if (rekomendasiBersih === REKOMENDASI_WAJIB_ALASAN && !alasanBersih) {
    throw new Error('Alasan wajib diisi bila memilih Tidak Dapat Ditindaklanjuti.')
  }
  if (alasanBersih.length > BATAS_PERMASALAHAN) {
    throw new Error(`Alasan maksimal ${BATAS_PERMASALAHAN} karakter.`)
  }

  const statusLama = usulan.status
  const waktu = new Date().toISOString()
  usulan.status = 'ditanggapi_opd'
  usulan.rekomendasiOpd = rekomendasiBersih
  usulan.alasanRekomendasi = alasanBersih
  usulan.tanggapanOpd = {
    teks: teksBersih,
    rekomendasi: rekomendasiBersih,
    rekomendasiLabel: labelRekomendasiOpd(rekomendasiBersih),
    alasan: alasanBersih,
    waktu,
    oleh: akun.aktor,
    olehId: akun.aktorId,
  }
  usulan.tanggalDiperbarui = waktu
  usulan.riwayat = usulan.riwayat ?? []
  usulan.riwayat.push({
    status: 'ditanggapi_opd',
    catatan: teksBersih,
    rekomendasi: rekomendasiBersih,
    alasan: alasanBersih,
    waktu,
    oleh: akun.aktor,
    olehId: akun.aktorId,
    sumber: 'opd',
  })

  catatAktivitasContoh({
    aktor: akun.aktor,
    aktorId: akun.aktorId,
    peran: 'opd',
    aksi: 'tanggapi_usulan_opd',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan:
      `Operator OPD ${akun.namaOpd} memberi tanggapan usulan ${usulan.kode} ` +
      `dengan rekomendasi "${labelRekomendasiOpd(rekomendasiBersih)}"` +
      ` (status: ${labelStatusUsulan(statusLama)} -> ${labelStatusUsulan('ditanggapi_opd')}).`,
  })

  catatNotifikasi({
    penerima: penerimaAdmin(),
    jenis: 'usulan_ditanggapi_opd',
    judul: 'Usulan ditanggapi OPD',
    pesan: `Usulan ${usulan.kode} ditanggapi oleh ${akun.namaOpd} dengan rekomendasi "${labelRekomendasiOpd(rekomendasiBersih)}".`,
    tautan: `/balitbang/usulan/${usulan.id}`,
    aktorId: akun.aktorId,
  })

  simpanDataContoh()
  return lengkapiUsulanUntukOpd(usulan)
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

function validasiCatatanAdmin(catatan, label = 'Catatan') {
  const bersih = String(catatan ?? '').trim()
  if (!bersih) throw new Error(`${label} wajib diisi.`)
  if (bersih.length < 5) throw new Error(`${label} minimal 5 karakter.`)
  if (bersih.length > BATAS_PERMASALAHAN) {
    throw new Error(`${label} maksimal ${BATAS_PERMASALAHAN} karakter.`)
  }
  return bersih
}

function pastikanUsulanBelumDitutup(usulan) {
  if (statusUsulanFinal(usulan.status)) {
    throw new Error('Usulan sudah ditutup dan tidak dapat diubah lagi.')
  }
}

/**
 * Admin meneruskan usulan ke OPD tujuan atau mengganti OPD tujuan.
 * Catatan penerusan wajib dan dicatat di riwayat.
 */
export async function teruskanUsulan(
  id,
  { opdTujuan = '', catatan = '' } = {},
  { pengguna } = {},
) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')

  const usulan = USULAN_CONTOH.find((item) => item.id === id)
  if (!usulan) throw new Error('Usulan tidak ditemukan.')
  pastikanUsulanBelumDitutup(usulan)

  const opdBersih = String(opdTujuan ?? '').trim()
  if (!opdBersih) throw new Error('OPD tujuan wajib dipilih untuk meneruskan usulan.')
  const opdMaster = OPD_CONTOH.find((item) => item.kunci === opdBersih)
  if (!opdMaster || opdMaster.aktif === false) {
    throw new Error('OPD tujuan tidak tersedia.')
  }

  const catatanBersih = validasiCatatanAdmin(catatan, 'Catatan penerusan')

  const opdLama = usulan.opdTujuan ?? ''
  const namaOpdBaru = getNamaOpd(opdBersih)
  const namaOpdLama = opdLama ? getNamaOpd(opdLama) : ''
  const gantiOpd = Boolean(opdLama) && opdLama !== opdBersih
  const statusLama = usulan.status
  const { aktor, aktorId, peran } = aktorPengguna(pengguna)
  const waktu = new Date().toISOString()

  usulan.status = 'diteruskan'
  usulan.opdTujuan = opdBersih
  usulan.tanggalDiteruskan = waktu
  if (opdLama !== opdBersih) {
    // Tanggapan dari OPD tujuan lama tidak berlaku untuk OPD tujuan baru.
    usulan.rekomendasiOpd = ''
    usulan.alasanRekomendasi = ''
    usulan.tanggapanOpd = null
  }
  usulan.tanggalDiperbarui = waktu
  usulan.riwayat = usulan.riwayat ?? []
  usulan.riwayat.push({
    status: 'diteruskan',
    catatan: catatanBersih,
    opdTujuan: opdBersih,
    opdTujuanSebelumnya: gantiOpd ? opdLama : undefined,
    waktu,
    oleh: aktor,
    olehId: aktorId,
  })

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi: 'teruskan_usulan',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan:
      `Usulan ${usulan.kode} diteruskan ke ${namaOpdBaru}` +
      (gantiOpd ? ` (diganti dari ${namaOpdLama})` : '') +
      ` dari status "${labelStatusUsulan(statusLama)}". Catatan penerusan: ${catatanBersih}`,
  })

  catatNotifikasi({
    penerima: penerimaOpd(opdBersih),
    jenis: 'usulan_diteruskan',
    judul: 'Usulan diteruskan',
    pesan: `Usulan ${usulan.kode} diteruskan ke ${namaOpdBaru} untuk ditanggapi.`,
    tautan: `/opd/usulan-diteruskan/${usulan.id}`,
    aktorId,
  })

  simpanDataContoh()
  return lengkapiUsulan(usulan)
}

/**
 * Admin meminta tanggapan ulang atau informasi tambahan dari OPD tujuan.
 * Status kembali ke Diteruskan ke OPD dengan catatan baru di riwayat.
 */
export async function mintaTanggapanUlang(
  id,
  { catatan = '' } = {},
  { pengguna } = {},
) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')

  const usulan = USULAN_CONTOH.find((item) => item.id === id)
  if (!usulan) throw new Error('Usulan tidak ditemukan.')
  pastikanUsulanBelumDitutup(usulan)
  if (!usulan.opdTujuan) {
    throw new Error('Usulan belum diteruskan ke OPD mana pun.')
  }

  const catatanBersih = validasiCatatanAdmin(catatan, 'Catatan permintaan tanggapan')
  const statusLama = usulan.status
  const { aktor, aktorId, peran } = aktorPengguna(pengguna)
  const waktu = new Date().toISOString()

  usulan.status = 'diteruskan'
  usulan.tanggalDiperbarui = waktu
  usulan.riwayat = usulan.riwayat ?? []
  usulan.riwayat.push({
    status: 'diteruskan',
    catatan: catatanBersih,
    opdTujuan: usulan.opdTujuan,
    permintaanUlang: true,
    waktu,
    oleh: aktor,
    olehId: aktorId,
  })

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi: 'minta_tanggapan_ulang',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan:
      `Admin meminta tanggapan ulang untuk usulan ${usulan.kode} kepada ` +
      `${getNamaOpd(usulan.opdTujuan)} (status "${labelStatusUsulan(statusLama)}" ` +
      `kembali ke "${labelStatusUsulan('diteruskan')}"). Catatan: ${catatanBersih}`,
  })

  catatNotifikasi({
    penerima: penerimaOpd(usulan.opdTujuan),
    jenis: 'usulan_diteruskan',
    judul: 'Tanggapan ulang diminta',
    pesan: `Admin meminta tanggapan ulang untuk usulan ${usulan.kode}. Catatan: ${ringkasTeks(catatanBersih, 120)}`,
    tautan: `/opd/usulan-diteruskan/${usulan.id}`,
    aktorId,
  })

  simpanDataContoh()
  return lengkapiUsulan(usulan)
}

/**
 * Admin menutup usulan dengan status akhir dan tanggapan akhir yang terlihat
 * oleh pengusul. Tanggapan OPD tidak otomatis terlihat oleh tamu.
 */
export async function tutupUsulan(
  id,
  { status = '', tanggapanAkhir = '' } = {},
  { pengguna } = {},
) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Usulan Masuk')

  const usulan = USULAN_CONTOH.find((item) => item.id === id)
  if (!usulan) throw new Error('Usulan tidak ditemukan.')
  pastikanUsulanBelumDitutup(usulan)

  const statusBersih = String(status ?? '').trim()
  if (!STATUS_AKHIR_USULAN.includes(statusBersih)) {
    throw new Error('Status akhir harus Diterima atau Tidak Dapat Ditindaklanjuti.')
  }

  const teksBersih = String(tanggapanAkhir ?? '').trim()
  if (!teksBersih) {
    throw new Error('Tanggapan akhir wajib diisi karena akan terlihat oleh pengusul.')
  }
  if (teksBersih.length < 5) {
    throw new Error('Tanggapan akhir minimal 5 karakter.')
  }
  if (teksBersih.length > BATAS_PERMASALAHAN) {
    throw new Error(`Tanggapan akhir maksimal ${BATAS_PERMASALAHAN} karakter.`)
  }

  const statusLama = usulan.status
  const { aktor, aktorId, peran } = aktorPengguna(pengguna)
  const waktu = new Date().toISOString()

  usulan.status = statusBersih
  usulan.tanggapanAkhir = {
    teks: teksBersih,
    status: statusBersih,
    statusLabel: labelStatusUsulan(statusBersih),
    waktu,
    oleh: aktor,
    olehId: aktorId,
  }
  usulan.tanggalDiperbarui = waktu
  usulan.riwayat = usulan.riwayat ?? []
  usulan.riwayat.push({
    status: statusBersih,
    catatan: teksBersih,
    waktu,
    oleh: aktor,
    olehId: aktorId,
    sumber: 'admin',
  })

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi: 'tutup_usulan',
    dokumenId: null,
    jenisEntitas: 'usulan',
    entitasId: usulan.id,
    keterangan:
      `Usulan ${usulan.kode} ditutup dari status "${labelStatusUsulan(statusLama)}" ` +
      `menjadi "${labelStatusUsulan(statusBersih)}". Tanggapan akhir: ${teksBersih}`,
  })

  catatNotifikasi({
    penerima: penerimaPengguna(usulan.pembuatId),
    jenis: 'tanggapan_akhir_usulan',
    judul: 'Tanggapan akhir usulan',
    pesan: `Usulan ${usulan.kode} telah ditutup dengan status "${labelStatusUsulan(statusBersih)}".`,
    tautan: usulan.asal === 'opd' ? '/opd/usulan-saya' : '/',
    aktorId,
  })

  simpanDataContoh()
  return lengkapiUsulan(usulan)
}
