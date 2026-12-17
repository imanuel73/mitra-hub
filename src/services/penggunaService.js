// Lapisan service pengguna dan hak akses (SESI 10A), memakai data contoh.
// Kata sandi TIDAK pernah disimpan atau ditampilkan di mock; alur atur ulang
// kata sandi hanya simulasi.
// Validasi peran di sini hanya untuk front end. Backend asli WAJIB
// menegakkan aturan yang sama di server.

import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import { PERAN, PERAN_MASTER } from '../constants/peran.js'
import { keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { validasiEmail } from './masterDataService.js'

// Peran yang hanya boleh dibuat atau diubah oleh super_admin.
export const PERAN_DILINDUNGI = ['super_admin', 'admin_balitbang']

function lengkapi(pengguna) {
  const opd = OPD_CONTOH.find((item) => item.kunci === pengguna.opd)
  return {
    ...pengguna,
    aktif: pengguna.aktif !== false,
    opdNama: opd?.nama ?? null,
  }
}

function pastikanPengelola(aktor) {
  if (!aktor || !aktor.aktor) {
    throw new Error('Nama pengguna tidak diketahui. Silakan masuk kembali.')
  }
  if (!PERAN_MASTER.includes(aktor.peran)) {
    throw new Error(
      'Hanya Admin Balitbang atau Super Admin yang dapat mengelola pengguna.',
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

function cariPengguna(email) {
  const kunci = keHurufKecil(email)
  const pengguna = PENGGUNA_TAMBAHAN.find(
    (item) => keHurufKecil(item.email) === kunci,
  )
  if (!pengguna) throw new Error('Pengguna tidak ditemukan.')
  return pengguna
}

function validasiDataPengguna(data) {
  const nama = String(data?.nama ?? '').trim()
  const email = String(data?.email ?? '').trim().toLowerCase()
  const peran = String(data?.peran ?? '').trim()

  if (!nama) throw new Error('Nama pengguna wajib diisi.')
  if (nama.length < 3) throw new Error('Nama pengguna minimal 3 karakter.')
  if (!email) throw new Error('Email wajib diisi.')
  if (!validasiEmail(email)) throw new Error('Format email tidak valid.')
  if (!peran) throw new Error('Peran pengguna wajib dipilih.')
  if (!PERAN[peran]) throw new Error('Peran pengguna tidak valid.')

  let opd = data?.opd ? String(data.opd).trim() : ''
  if (peran === 'opd') {
    if (!opd) throw new Error('Operator OPD wajib terhubung ke satu OPD.')
    const opdData = OPD_CONTOH.find((item) => item.kunci === opd)
    if (!opdData) throw new Error('OPD yang dipilih tidak ditemukan.')
    if (opdData.aktif === false) {
      throw new Error('OPD yang dipilih tidak aktif.')
    }
  } else {
    opd = ''
  }

  return { nama, email, peran, opd: opd || null }
}

function pastikanBolehKelolaPeran(peranLama, peranBaru, aktor) {
  if (aktor.peran === 'super_admin') return
  if (
    PERAN_DILINDUNGI.includes(peranLama) ||
    PERAN_DILINDUNGI.includes(peranBaru)
  ) {
    throw new Error(
      'Hanya Super Admin yang dapat membuat atau mengubah pengguna dengan peran Super Admin atau Admin Balitbang.',
    )
  }
}

export async function daftarPengguna({ peran = '', aktif, cari = '' } = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  const daftar = PENGGUNA_TAMBAHAN.filter(
    (pengguna) =>
      (!peran || pengguna.peran === peran) &&
      (aktif === undefined || (pengguna.aktif !== false) === Boolean(aktif)),
  )
    .map(lengkapi)
    .filter((pengguna) => {
      if (!kueri) return true
      return [
        pengguna.nama,
        pengguna.email,
        PERAN[pengguna.peran]?.label,
        pengguna.opdNama,
      ]
        .join(' ')
        .toLowerCase()
        .includes(kueri)
    })
    .sort((a, b) => a.nama.localeCompare(b.nama, 'id'))
  return salin(daftar)
}

export async function statistikPengguna() {
  await tunda()
  const aktif = PENGGUNA_TAMBAHAN.filter(
    (pengguna) => pengguna.aktif !== false,
  ).length
  return { total: PENGGUNA_TAMBAHAN.length, aktif }
}

export async function tambahPengguna(data = {}, aktor) {
  await tunda()
  pastikanPengelola(aktor)
  const bersih = validasiDataPengguna(data)
  if (
    PENGGUNA_TAMBAHAN.some(
      (pengguna) => keHurufKecil(pengguna.email) === bersih.email,
    )
  ) {
    throw new Error('Email sudah terdaftar. Gunakan email lain.')
  }
  pastikanBolehKelolaPeran('opd', bersih.peran, aktor)

  const pengguna = {
    nama: bersih.nama,
    email: bersih.email,
    peran: bersih.peran,
    opd: bersih.opd,
    aktif: data?.aktif !== false,
  }
  PENGGUNA_TAMBAHAN.push(pengguna)
  catatLog(aktor, 'tambah_data', `Menambah pengguna "${pengguna.nama}" (${pengguna.email}).`)
  return salin(lengkapi(pengguna))
}

export async function ubahPengguna(emailLama, data = {}, aktor) {
  await tunda()
  pastikanPengelola(aktor)
  const pengguna = cariPengguna(emailLama)
  const bersih = validasiDataPengguna({ ...data, email: pengguna.email })
  pastikanBolehKelolaPeran(pengguna.peran, bersih.peran, aktor)

  const emailSama =
    keHurufKecil(aktor.email) === keHurufKecil(pengguna.email)
  if (emailSama && bersih.peran !== pengguna.peran) {
    throw new Error(
      'Anda tidak dapat menurunkan atau mengubah peran akun sendiri.',
    )
  }

  const namaLama = pengguna.nama
  pengguna.nama = bersih.nama
  pengguna.peran = bersih.peran
  pengguna.opd = bersih.opd
  catatLog(
    aktor,
    'ubah_data',
    `Mengubah pengguna "${namaLama}" (${pengguna.email}) menjadi "${pengguna.nama}" dengan peran ${PERAN[pengguna.peran].label}.`,
  )
  return salin(lengkapi(pengguna))
}

export async function aturAktifPengguna(email, aktif, aktor) {
  await tunda()
  pastikanPengelola(aktor)
  const pengguna = cariPengguna(email)
  pastikanBolehKelolaPeran(pengguna.peran, pengguna.peran, aktor)

  if (
    keHurufKecil(aktor.email) === keHurufKecil(pengguna.email) &&
    !aktif
  ) {
    throw new Error('Anda tidak dapat menonaktifkan akun sendiri.')
  }

  pengguna.aktif = Boolean(aktif)
  catatLog(
    aktor,
    pengguna.aktif ? 'aktifkan_data' : 'nonaktifkan_data',
    `${pengguna.aktif ? 'Mengaktifkan' : 'Menonaktifkan'} pengguna "${pengguna.nama}" (${pengguna.email}).`,
  )
  return salin(lengkapi(pengguna))
}

// Alur tiruan: tidak membuat, menyimpan, atau menampilkan kata sandi asli.
export async function aturUlangKataSandi(email, aktor) {
  await tunda()
  pastikanPengelola(aktor)
  const pengguna = cariPengguna(email)
  pastikanBolehKelolaPeran(pengguna.peran, pengguna.peran, aktor)
  catatLog(
    aktor,
    'atur_kata_sandi',
    `Mencatat permintaan atur ulang kata sandi tiruan untuk "${pengguna.nama}" (${pengguna.email}).`,
  )
  return {
    pesan: `Permintaan atur ulang kata sandi tiruan untuk ${pengguna.email} sudah dicatat. Kata sandi tidak disimpan atau ditampilkan di mock.`,
  }
}
