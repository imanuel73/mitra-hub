// Lapisan service data master (SESI 10A): sektor + subkategori, jenis
// dokumen, kata kunci standar, dan OPD. Semua perubahan disimpan lewat
// penyimpananContoh dan tercatat di aktivitas (activity_logs versi contoh).
//
// Validasi peran di sini hanya untuk front end. Backend asli WAJIB
// menegakkan aturan yang sama di server.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import {
  JENIS_DOKUMEN_CONTOH,
  KATA_KUNCI_CONTOH,
  SEKTOR_CONTOH,
} from '../mocks/masterData.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import { PERAN_MASTER } from '../constants/peran.js'
import { keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'

export const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validasiEmail(email) {
  return POLA_EMAIL.test(String(email ?? '').trim())
}

function slugify(teks) {
  return String(teks ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function buatKunciUnik(nama, daftar, ambilKunci = (item) => item.kunci) {
  const dasar = slugify(nama) || 'data'
  const terpakai = new Set(daftar.map((item) => ambilKunci(item)))
  if (!terpakai.has(dasar)) return dasar
  let urutan = 2
  while (terpakai.has(`${dasar}-${urutan}`)) urutan += 1
  return `${dasar}-${urutan}`
}

function pastikanAktor(aktor) {
  if (!aktor || !aktor.aktor) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }
  if (!PERAN_MASTER.includes(aktor.peran)) {
    throw new Error(
      'Hanya Admin Balitbang atau Super Admin yang dapat mengelola data master.',
    )
  }
}

function catatLog(aktor, aksi, keterangan) {
  catatAktivitasContoh({
    aktor: aktor.aktor,
    peran: aktor.peran,
    aksi,
    dokumenId: null,
    keterangan,
  })
  simpanDataContoh()
}

// ---------------------------------------------------------------------------
// A. Sektor dan subkategori
// ---------------------------------------------------------------------------

function lengkapiSektor(sektor) {
  const subkategori = (sektor.subkategori ?? []).map((sub) => ({
    ...sub,
    aktif: sub.aktif !== false,
    jumlahDokumen: DOKUMEN_CONTOH.filter(
      (dokumen) =>
        dokumen.sektor === sektor.kunci && dokumen.subbidang === sub.nama,
    ).length,
  }))
  return {
    ...sektor,
    aktif: sektor.aktif !== false,
    subkategori,
    jumlahDokumen: DOKUMEN_CONTOH.filter(
      (dokumen) => dokumen.sektor === sektor.kunci,
    ).length,
  }
}

export async function daftarSektor({ cari = '', aktif } = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  return salin(
    SEKTOR_CONTOH.filter((sektor) => {
      if (aktif !== undefined && (sektor.aktif !== false) !== Boolean(aktif)) {
        return false
      }
      if (!kueri) return true
      const teks = [
        sektor.nama,
        sektor.kunci,
        ...(sektor.subkategori ?? []).map((sub) => sub.nama),
      ]
        .join(' ')
        .toLowerCase()
      return teks.includes(kueri)
    })
      .map(lengkapiSektor)
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
  )
}

function cariSektor(kunci) {
  const sektor = SEKTOR_CONTOH.find((item) => item.kunci === kunci)
  if (!sektor) throw new Error('Sektor tidak ditemukan.')
  return sektor
}

export async function tambahSektor({ nama, aktif = true } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama sektor wajib diisi.')
  if (namaBersih.length < 3) throw new Error('Nama sektor minimal 3 karakter.')
  if (
    SEKTOR_CONTOH.some(
      (sektor) => keHurufKecil(sektor.nama) === keHurufKecil(namaBersih),
    )
  ) {
    throw new Error('Nama sektor sudah digunakan.')
  }

  const sektor = {
    kunci: buatKunciUnik(namaBersih, SEKTOR_CONTOH),
    nama: namaBersih,
    aktif: aktif !== false,
    subkategori: [],
  }
  SEKTOR_CONTOH.push(sektor)
  catatLog(aktor, 'tambah_data', `Menambah sektor "${sektor.nama}".`)
  return salin(lengkapiSektor(sektor))
}

export async function ubahSektor(kunci, { nama } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(kunci)
  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama sektor wajib diisi.')
  if (namaBersih.length < 3) throw new Error('Nama sektor minimal 3 karakter.')
  if (
    SEKTOR_CONTOH.some(
      (item) =>
        item.kunci !== sektor.kunci &&
        keHurufKecil(item.nama) === keHurufKecil(namaBersih),
    )
  ) {
    throw new Error('Nama sektor sudah digunakan.')
  }

  const namaLama = sektor.nama
  sektor.nama = namaBersih
  catatLog(aktor, 'ubah_data', `Mengubah sektor "${namaLama}" menjadi "${namaBersih}".`)
  return salin(lengkapiSektor(sektor))
}

export async function aturAktifSektor(kunci, aktif, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(kunci)
  sektor.aktif = Boolean(aktif)
  catatLog(
    aktor,
    sektor.aktif ? 'aktifkan_data' : 'nonaktifkan_data',
    `${sektor.aktif ? 'Mengaktifkan' : 'Menonaktifkan'} sektor "${sektor.nama}".`,
  )
  return salin(lengkapiSektor(sektor))
}

export async function hapusSektor(kunci, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(kunci)
  if (DOKUMEN_CONTOH.some((dokumen) => dokumen.sektor === sektor.kunci)) {
    throw new Error(
      'Sektor sudah dipakai dokumen dan tidak dapat dihapus permanen. Nonaktifkan sektor ini saja.',
    )
  }
  const indeks = SEKTOR_CONTOH.indexOf(sektor)
  SEKTOR_CONTOH.splice(indeks, 1)
  catatLog(aktor, 'hapus_data', `Menghapus permanen sektor "${sektor.nama}".`)
  return true
}

export async function tambahSubkategori(sektorKunci, { nama } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(sektorKunci)
  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama subkategori wajib diisi.')
  if (namaBersih.length < 2) throw new Error('Nama subkategori minimal 2 karakter.')
  if (!Array.isArray(sektor.subkategori)) sektor.subkategori = []
  if (
    sektor.subkategori.some(
      (sub) => keHurufKecil(sub.nama) === keHurufKecil(namaBersih),
    )
  ) {
    throw new Error('Nama subkategori sudah ada pada sektor ini.')
  }

  const sub = {
    kunci: buatKunciUnik(namaBersih, sektor.subkategori),
    nama: namaBersih,
    aktif: true,
  }
  sektor.subkategori.push(sub)
  catatLog(
    aktor,
    'tambah_data',
    `Menambah subkategori "${sub.nama}" pada sektor "${sektor.nama}".`,
  )
  return salin(lengkapiSektor(sektor))
}

function cariSubkategori(sektor, subKunci) {
  const sub = (sektor.subkategori ?? []).find((item) => item.kunci === subKunci)
  if (!sub) throw new Error('Subkategori tidak ditemukan.')
  return sub
}

export async function ubahSubkategori(sektorKunci, subKunci, { nama } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(sektorKunci)
  const sub = cariSubkategori(sektor, subKunci)
  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama subkategori wajib diisi.')
  if (namaBersih.length < 2) throw new Error('Nama subkategori minimal 2 karakter.')
  if (
    sektor.subkategori.some(
      (item) =>
        item.kunci !== sub.kunci &&
        keHurufKecil(item.nama) === keHurufKecil(namaBersih),
    )
  ) {
    throw new Error('Nama subkategori sudah ada pada sektor ini.')
  }

  const namaLama = sub.nama
  sub.nama = namaBersih
  // Nama subkategori dipakai sebagai teks subbidang pada dokumen lama.
  DOKUMEN_CONTOH.forEach((dokumen) => {
    if (dokumen.sektor === sektor.kunci && dokumen.subbidang === namaLama) {
      dokumen.subbidang = namaBersih
    }
  })
  catatLog(
    aktor,
    'ubah_data',
    `Mengubah subkategori "${namaLama}" menjadi "${namaBersih}" pada sektor "${sektor.nama}".`,
  )
  return salin(lengkapiSektor(sektor))
}

export async function aturAktifSubkategori(sektorKunci, subKunci, aktif, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(sektorKunci)
  const sub = cariSubkategori(sektor, subKunci)
  sub.aktif = Boolean(aktif)
  catatLog(
    aktor,
    sub.aktif ? 'aktifkan_data' : 'nonaktifkan_data',
    `${sub.aktif ? 'Mengaktifkan' : 'Menonaktifkan'} subkategori "${sub.nama}" pada sektor "${sektor.nama}".`,
  )
  return salin(lengkapiSektor(sektor))
}

export async function hapusSubkategori(sektorKunci, subKunci, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const sektor = cariSektor(sektorKunci)
  const sub = cariSubkategori(sektor, subKunci)
  if (
    DOKUMEN_CONTOH.some(
      (dokumen) =>
        dokumen.sektor === sektor.kunci && dokumen.subbidang === sub.nama,
    )
  ) {
    throw new Error(
      'Subkategori sudah dipakai dokumen dan tidak dapat dihapus permanen. Nonaktifkan subkategori ini saja.',
    )
  }
  sektor.subkategori = sektor.subkategori.filter((item) => item.kunci !== sub.kunci)
  catatLog(
    aktor,
    'hapus_data',
    `Menghapus permanen subkategori "${sub.nama}" dari sektor "${sektor.nama}".`,
  )
  return true
}

// ---------------------------------------------------------------------------
// B. Jenis dokumen dan kata kunci standar
// ---------------------------------------------------------------------------

export async function daftarJenisDokumen({ cari = '', aktif } = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  return salin(
    JENIS_DOKUMEN_CONTOH.filter((jenis) => {
      if (aktif !== undefined && (jenis.aktif !== false) !== Boolean(aktif)) {
        return false
      }
      if (!kueri) return true
      return [jenis.nama, jenis.kunci, jenis.keterangan]
        .join(' ')
        .toLowerCase()
        .includes(kueri)
    })
      .map((jenis) => ({
        ...jenis,
        aktif: jenis.aktif !== false,
        jumlahDokumen: DOKUMEN_CONTOH.filter(
          (dokumen) => dokumen.jenis === jenis.kunci,
        ).length,
      }))
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
  )
}

function cariJenis(kunci) {
  const jenis = JENIS_DOKUMEN_CONTOH.find((item) => item.kunci === kunci)
  if (!jenis) throw new Error('Jenis dokumen tidak ditemukan.')
  return jenis
}

export async function tambahJenisDokumen(
  { nama, keterangan = '', aktif = true } = {},
  aktor,
) {
  await tunda()
  pastikanAktor(aktor)
  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama jenis dokumen wajib diisi.')
  if (namaBersih.length < 3) {
    throw new Error('Nama jenis dokumen minimal 3 karakter.')
  }
  if (
    JENIS_DOKUMEN_CONTOH.some(
      (jenis) => keHurufKecil(jenis.nama) === keHurufKecil(namaBersih),
    )
  ) {
    throw new Error('Nama jenis dokumen sudah digunakan.')
  }
  const jenis = {
    kunci: buatKunciUnik(namaBersih, JENIS_DOKUMEN_CONTOH),
    nama: namaBersih,
    keterangan: String(keterangan ?? '').trim(),
    aktif: aktif !== false,
  }
  JENIS_DOKUMEN_CONTOH.push(jenis)
  catatLog(aktor, 'tambah_data', `Menambah jenis dokumen "${jenis.nama}".`)
  return salin(jenis)
}

export async function ubahJenisDokumen(kunci, { nama, keterangan = '' } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const jenis = cariJenis(kunci)
  const namaBersih = String(nama ?? '').trim()
  if (!namaBersih) throw new Error('Nama jenis dokumen wajib diisi.')
  if (namaBersih.length < 3) {
    throw new Error('Nama jenis dokumen minimal 3 karakter.')
  }
  if (
    JENIS_DOKUMEN_CONTOH.some(
      (item) =>
        item.kunci !== jenis.kunci &&
        keHurufKecil(item.nama) === keHurufKecil(namaBersih),
    )
  ) {
    throw new Error('Nama jenis dokumen sudah digunakan.')
  }
  const namaLama = jenis.nama
  jenis.nama = namaBersih
  jenis.keterangan = String(keterangan ?? '').trim()
  catatLog(aktor, 'ubah_data', `Mengubah jenis dokumen "${namaLama}" menjadi "${namaBersih}".`)
  return salin(jenis)
}

export async function aturAktifJenisDokumen(kunci, aktif, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const jenis = cariJenis(kunci)
  jenis.aktif = Boolean(aktif)
  catatLog(
    aktor,
    jenis.aktif ? 'aktifkan_data' : 'nonaktifkan_data',
    `${jenis.aktif ? 'Mengaktifkan' : 'Menonaktifkan'} jenis dokumen "${jenis.nama}".`,
  )
  return salin(jenis)
}

export async function hapusJenisDokumen(kunci, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const jenis = cariJenis(kunci)
  if (DOKUMEN_CONTOH.some((dokumen) => dokumen.jenis === jenis.kunci)) {
    throw new Error(
      'Jenis dokumen sudah dipakai dokumen dan tidak dapat dihapus permanen. Nonaktifkan jenis ini saja.',
    )
  }
  const indeks = JENIS_DOKUMEN_CONTOH.indexOf(jenis)
  JENIS_DOKUMEN_CONTOH.splice(indeks, 1)
  catatLog(aktor, 'hapus_data', `Menghapus permanen jenis dokumen "${jenis.nama}".`)
  return true
}

function buatIdKataKunci() {
  const nomor = KATA_KUNCI_CONTOH.map((item) => {
    const cocok = /^kk-(\d+)$/.exec(item.id ?? '')
    return cocok ? Number(cocok[1]) : 0
  })
  const berikutnya = (nomor.length ? Math.max(...nomor) : 0) + 1
  let id = `kk-${String(berikutnya).padStart(3, '0')}`
  while (KATA_KUNCI_CONTOH.some((item) => item.id === id)) {
    id = `kk-${String(Number(id.slice(3)) + 1).padStart(3, '0')}`
  }
  return id
}

function cariKataKunci(id) {
  const item = KATA_KUNCI_CONTOH.find((kata) => kata.id === id)
  if (!item) throw new Error('Kata kunci standar tidak ditemukan.')
  return item
}

export async function daftarKataKunci({ cari = '', aktif } = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  return salin(
    KATA_KUNCI_CONTOH.filter((item) => {
      if (aktif !== undefined && (item.aktif !== false) !== Boolean(aktif)) {
        return false
      }
      if (!kueri) return true
      return keHurufKecil(item.kata).includes(kueri)
    })
      .map((item) => ({ ...item, aktif: item.aktif !== false }))
      .sort((a, b) => a.kata.localeCompare(b.kata, 'id')),
  )
}

export async function tambahKataKunci({ kata, aktif = true } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const kataBersih = String(kata ?? '').trim()
  if (!kataBersih) throw new Error('Kata kunci wajib diisi.')
  if (
    KATA_KUNCI_CONTOH.some(
      (item) => keHurufKecil(item.kata) === keHurufKecil(kataBersih),
    )
  ) {
    throw new Error('Kata kunci sudah ada dalam daftar standar.')
  }
  const item = { id: buatIdKataKunci(), kata: kataBersih, aktif: aktif !== false }
  KATA_KUNCI_CONTOH.push(item)
  catatLog(aktor, 'tambah_data', `Menambah kata kunci standar "${item.kata}".`)
  return salin(item)
}

export async function ubahKataKunci(id, { kata } = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const item = cariKataKunci(id)
  const kataBersih = String(kata ?? '').trim()
  if (!kataBersih) throw new Error('Kata kunci wajib diisi.')
  if (
    KATA_KUNCI_CONTOH.some(
      (lain) =>
        lain.id !== item.id &&
        keHurufKecil(lain.kata) === keHurufKecil(kataBersih),
    )
  ) {
    throw new Error('Kata kunci sudah ada dalam daftar standar.')
  }
  const kataLama = item.kata
  item.kata = kataBersih
  catatLog(aktor, 'ubah_data', `Mengubah kata kunci standar "${kataLama}" menjadi "${kataBersih}".`)
  return salin(item)
}

export async function aturAktifKataKunci(id, aktif, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const item = cariKataKunci(id)
  item.aktif = Boolean(aktif)
  catatLog(
    aktor,
    item.aktif ? 'aktifkan_data' : 'nonaktifkan_data',
    `${item.aktif ? 'Mengaktifkan' : 'Menonaktifkan'} kata kunci standar "${item.kata}".`,
  )
  return salin(item)
}

export async function hapusKataKunci(id, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const item = cariKataKunci(id)
  const indeks = KATA_KUNCI_CONTOH.indexOf(item)
  KATA_KUNCI_CONTOH.splice(indeks, 1)
  catatLog(aktor, 'hapus_data', `Menghapus kata kunci standar "${item.kata}".`)
  return true
}

// ---------------------------------------------------------------------------
// C. Data OPD
// ---------------------------------------------------------------------------

function lengkapiOpd(opd) {
  return {
    ...opd,
    deskripsi: opd.deskripsi ?? '',
    aktif: opd.aktif !== false,
  }
}

export async function daftarOpd({ cari = '', aktif } = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  return salin(
    OPD_CONTOH.filter((opd) => {
      if (aktif !== undefined && (opd.aktif !== false) !== Boolean(aktif)) {
        return false
      }
      if (!kueri) return true
      return [opd.nama, opd.kode, opd.penanggungJawab, opd.email, opd.deskripsi]
        .join(' ')
        .toLowerCase()
        .includes(kueri)
    })
      .map(lengkapiOpd)
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
  )
}

function cariOpd(kunci) {
  const opd = OPD_CONTOH.find((item) => item.kunci === kunci)
  if (!opd) throw new Error('OPD tidak ditemukan.')
  return opd
}

function validasiDataOpd(data) {
  const nama = String(data?.nama ?? '').trim()
  const kode = String(data?.kode ?? '').trim().toUpperCase()
  const deskripsi = String(data?.deskripsi ?? '').trim()
  const penanggungJawab = String(data?.penanggungJawab ?? '').trim()
  const email = String(data?.email ?? '').trim().toLowerCase()

  if (!nama) throw new Error('Nama OPD wajib diisi.')
  if (nama.length < 3) throw new Error('Nama OPD minimal 3 karakter.')
  if (!kode) throw new Error('Kode OPD wajib diisi.')
  if (!/^[A-Z0-9-]+$/.test(kode)) {
    throw new Error('Kode OPD hanya boleh huruf, angka, dan tanda hubung.')
  }
  if (!penanggungJawab) throw new Error('Kontak penanggung jawab wajib diisi.')
  if (!email) throw new Error('Email OPD wajib diisi.')
  if (!validasiEmail(email)) throw new Error('Format email OPD tidak valid.')

  return { nama, kode, deskripsi, penanggungJawab, email }
}

export async function tambahOpd(data = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const bersih = validasiDataOpd(data)
  if (
    OPD_CONTOH.some(
      (opd) => String(opd.kode).toUpperCase() === bersih.kode,
    )
  ) {
    throw new Error('Kode OPD sudah digunakan. Gunakan kode lain.')
  }
  if (
    OPD_CONTOH.some(
      (opd) => keHurufKecil(opd.nama) === keHurufKecil(bersih.nama),
    )
  ) {
    throw new Error('Nama OPD sudah digunakan.')
  }

  const opd = {
    kunci: buatKunciUnik(bersih.nama, OPD_CONTOH),
    nama: bersih.nama,
    kode: bersih.kode,
    deskripsi: bersih.deskripsi,
    penanggungJawab: bersih.penanggungJawab,
    email: bersih.email,
    lokasi: String(data?.lokasi ?? '').trim() || 'Kota Mitra',
    aktif: true,
  }
  OPD_CONTOH.push(opd)
  catatLog(aktor, 'tambah_data', `Menambah OPD "${opd.nama}" (${opd.kode}).`)
  return salin(lengkapiOpd(opd))
}

export async function ubahOpd(kunci, data = {}, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const opd = cariOpd(kunci)
  const bersih = validasiDataOpd(data)
  if (
    OPD_CONTOH.some(
      (item) =>
        item.kunci !== opd.kunci &&
        String(item.kode).toUpperCase() === bersih.kode,
    )
  ) {
    throw new Error('Kode OPD sudah digunakan. Gunakan kode lain.')
  }
  if (
    OPD_CONTOH.some(
      (item) =>
        item.kunci !== opd.kunci &&
        keHurufKecil(item.nama) === keHurufKecil(bersih.nama),
    )
  ) {
    throw new Error('Nama OPD sudah digunakan.')
  }
  const namaLama = opd.nama
  Object.assign(opd, {
    nama: bersih.nama,
    kode: bersih.kode,
    deskripsi: bersih.deskripsi,
    penanggungJawab: bersih.penanggungJawab,
    email: bersih.email,
  })
  catatLog(aktor, 'ubah_data', `Mengubah data OPD "${namaLama}" menjadi "${bersih.nama}".`)
  return salin(lengkapiOpd(opd))
}

export async function aturAktifOpd(kunci, aktif, aktor) {
  await tunda()
  pastikanAktor(aktor)
  const opd = cariOpd(kunci)
  opd.aktif = Boolean(aktif)
  catatLog(
    aktor,
    opd.aktif ? 'aktifkan_data' : 'nonaktifkan_data',
    `${opd.aktif ? 'Mengaktifkan' : 'Menonaktifkan'} OPD "${opd.nama}".`,
  )
  return salin(lengkapiOpd(opd))
}
