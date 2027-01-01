// Lapisan service notifikasi dalam aplikasi.
//
// Notifikasi dibuat di dalam fungsi service yang menyebabkan kejadian, bukan
// di komponen tampilan. Setiap notifikasi hanya boleh dibaca oleh penerimanya.
// Penjagaan kepemilikan di sini hanya untuk front end; backend asli WAJIB
// memeriksa pemilik notifikasi di server dan tidak boleh mengirim notifikasi
// pengguna lain ke klien.
//
// Integrasi email, push, atau kanal lain dapat ditambahkan kemudian
// (spesifikasi bagian 15). Saat ini notifikasi hanya tersimpan di aplikasi.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { NOTIFIKASI_CONTOH } from '../mocks/notifikasi.js'
import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
import { STATUS_ANTREAN_PEMERIKSAAN } from '../constants/statusDokumen.js'
import { AMBANG_VERIFIKASI_HARI } from '../constants/ambangWaktu.js'
import { PERAN_MASTER } from '../constants/peran.js'
import { buatHalaman, salin, tunda } from './pembantu.js'
import {
  KUNCI_PENYIMPANAN_CONTOH,
  muatUlangDataContoh,
  simpanDataContoh,
} from './penyimpananContoh.js'
import { cariPenggunaMaster } from './dataMaster.js'

function idPengguna(pengguna) {
  return pengguna?.email ?? pengguna?.id ?? null
}

function penggunaAktif() {
  return PENGGUNA_TAMBAHAN.filter(
    (pengguna) => pengguna?.email && pengguna.aktif !== false,
  )
}

export function penerimaAdmin() {
  return penggunaAktif()
    .filter((pengguna) => PERAN_MASTER.includes(pengguna.peran))
    .map((pengguna) => pengguna.email)
}

export function penerimaOpd(kunciOpd) {
  if (!kunciOpd) return []
  return penggunaAktif()
    .filter((pengguna) => pengguna.peran === 'opd' && pengguna.opd === kunciOpd)
    .map((pengguna) => pengguna.email)
}

export function penerimaVerifikator(emailAtauNama) {
  const master = cariPenggunaMaster(emailAtauNama)
  if (!master || master.aktif === false || master.peran !== 'verifikator') return []
  return [master.email]
}

export function penerimaPengguna(emailAtauNama) {
  const master = cariPenggunaMaster(emailAtauNama)
  if (!master || master.aktif === false) return []
  return [master.email]
}

/**
 * Memotong teks untuk pesan singkat. Jangan pernah memasukkan kontak pengusul
 * atau isi dokumen terbatas ke dalam pesan notifikasi.
 */
export function ringkasTeks(nilai, batas = 140) {
  const teks = String(nilai ?? '').replace(/\s+/g, ' ').trim()
  if (teks.length <= batas) return teks
  return `${teks.slice(0, Math.max(1, batas - 1)).trimEnd()}…`
}

/**
 * Membuat satu notifikasi untuk setiap penerima yang punya akun aktif.
 * Penerima yang sama dengan pelaku aksi dilewati. Bila `id` diberikan,
 * id tersebut dipakai sebagai kunci pencegah duplikasi (mis. pengingat).
 */
export function catatNotifikasi({
  penerima,
  jenis,
  judul,
  pesan,
  tautan = '',
  aktorId = null,
  id = null,
} = {}) {
  const daftarPenerima = Array.isArray(penerima) ? penerima : [penerima]
  const aktor = cariPenggunaMaster(aktorId)?.email ?? null
  const sudahAda = new Set(NOTIFIKASI_CONTOH.map((item) => item.id))
  const dibuat = []

  daftarPenerima.forEach((kandidat) => {
    const email = String(kandidat ?? '').trim().toLowerCase()
    if (!email || email === aktor) return
    const master = cariPenggunaMaster(email)
    if (!master || master.aktif === false) return

    const idNotifikasi = id
      ? `${id}:${master.email}`
      : `notif-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    if (sudahAda.has(idNotifikasi)) return

    const notifikasi = {
      id: idNotifikasi,
      penerima: master.email,
      jenis,
      judul,
      pesan,
      tautan,
      sudah_dibaca: false,
      dibuat_pada: new Date().toISOString(),
    }
    NOTIFIKASI_CONTOH.unshift(notifikasi)
    sudahAda.add(idNotifikasi)
    dibuat.push(notifikasi)
  })

  if (dibuat.length > 0) {
    // Satu penyimpanan untuk semua penerima pada kejadian yang sama.
    simpanDataContoh()
  }
  return salin(dibuat)
}

/**
 * Ringkasan untuk lonceng Topbar: jumlah belum dibaca dan 8 notifikasi
 * terbaru milik pengguna yang sedang masuk.
 */
export async function ringkasanNotifikasi({ pengguna, batas = 8 } = {}) {
  await tunda()
  const email = idPengguna(pengguna)
  if (!email) throw new Error('Silakan masuk untuk melihat notifikasi.')

  const milikSendiri = NOTIFIKASI_CONTOH.filter(
    (notifikasi) => notifikasi.penerima === email,
  ).sort((a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada))

  return {
    belumDibaca: milikSendiri.filter((notifikasi) => !notifikasi.sudah_dibaca)
      .length,
    terbaru: salin(milikSendiri.slice(0, batas)),
  }
}

/**
 * Daftar notifikasi milik pengguna untuk halaman /notifikasi.
 * Filter: 'belum_dibaca' atau 'semua'.
 */
export async function daftarNotifikasi({
  pengguna,
  filter = 'semua',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  const email = idPengguna(pengguna)
  if (!email) throw new Error('Silakan masuk untuk melihat notifikasi.')

  const hasil = NOTIFIKASI_CONTOH.filter(
    (notifikasi) =>
      notifikasi.penerima === email &&
      (filter !== 'belum_dibaca' || !notifikasi.sudah_dibaca),
  ).sort((a, b) => new Date(b.dibuat_pada) - new Date(a.dibuat_pada))

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Menandai satu notifikasi sebagai sudah dibaca. Hanya pemilik notifikasi
 * yang dapat melakukannya.
 */
export async function tandaiDibaca(id, { pengguna } = {}) {
  await tunda()
  const email = idPengguna(pengguna)
  if (!email) throw new Error('Silakan masuk untuk mengubah notifikasi.')

  const notifikasi = NOTIFIKASI_CONTOH.find(
    (item) => item.id === id && item.penerima === email,
  )
  if (!notifikasi) throw new Error('Notifikasi tidak ditemukan.')

  if (!notifikasi.sudah_dibaca) {
    notifikasi.sudah_dibaca = true
    simpanDataContoh()
  }
  return salin(notifikasi)
}

/**
 * Menandai seluruh notifikasi milik pengguna sebagai sudah dibaca.
 */
export async function tandaiSemuaDibaca({ pengguna } = {}) {
  await tunda()
  const email = idPengguna(pengguna)
  if (!email) throw new Error('Silakan masuk untuk mengubah notifikasi.')

  let jumlah = 0
  NOTIFIKASI_CONTOH.forEach((notifikasi) => {
    if (notifikasi.penerima === email && !notifikasi.sudah_dibaca) {
      notifikasi.sudah_dibaca = true
      jumlah += 1
    }
  })
  if (jumlah > 0) simpanDataContoh()
  return jumlah
}

/**
 * Membuat pengingat untuk Admin Balitbang dan Super Admin saat aplikasi
 * dimuat. Notifikasi dibuat untuk dokumen antrean yang belum ditugaskan atau
 * belum ditangani lebih dari AMBANG_VERIFIKASI_HARI.
 *
 * Id notifikasi deterministik mencegah pengingat yang sama dibuat berulang
 * setiap kali aplikasi dimuat atau dibuka di tab lain.
 */
export function periksaPengingatAntrean() {
  muatUlangDataContoh()
  const admin = penerimaAdmin()
  if (admin.length === 0) return 0

  let dibuat = 0
  DOKUMEN_CONTOH.filter((dokumen) =>
    STATUS_ANTREAN_PEMERIKSAAN.includes(dokumen.statusVerifikasi),
  ).forEach((dokumen) => {
    const mulai = new Date(
      dokumen.tanggalDiajukan ?? dokumen.tanggalUnggah,
    ).getTime()
    if (Number.isNaN(mulai)) return
    const lamaHari = Math.max(0, Math.floor((Date.now() - mulai) / 86400000))
    if (lamaHari <= AMBANG_VERIFIKASI_HARI) return

    const verifikatorId =
      dokumen.verifikatorId ??
      cariPenggunaMaster(dokumen.verifikator)?.email ??
      null
    const belumDitugaskan = !verifikatorId
    const jenis = belumDitugaskan
      ? 'dokumen_belum_ditugaskan'
      : 'dokumen_belum_ditangani'
    const judul = belumDitugaskan
      ? 'Dokumen belum ditugaskan'
      : 'Dokumen belum ditangani'
    const pesan = belumDitugaskan
      ? `Dokumen ${dokumen.kode} belum ditugaskan dan sudah menunggu ${lamaHari} hari.`
      : `Dokumen ${dokumen.kode} belum ditangani dan sudah menunggu ${lamaHari} hari.`

    const hasil = catatNotifikasi({
      penerima: admin,
      jenis,
      judul,
      pesan,
      tautan: `/balitbang/dokumen/${dokumen.id}`,
      id: `notif-pengingat-${jenis}-${dokumen.id}`,
    })
    dibuat += hasil.length
  })

  return dibuat
}

// Dipakai untuk membersihkan data contoh saat pengembangan/demo.
export { KUNCI_PENYIMPANAN_CONTOH }
