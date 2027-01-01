// Lapisan service pengguna dan hak akses (SESI 10A), memakai data contoh.
// Kata sandi TIDAK pernah disimpan sebagai teks asli: mock menyimpan hash
// SHA-256 dengan salt per pengguna (lihat services/kataSandi.js). Backend asli
// WAJIB memakai bcrypt atau argon2 dan menegakkan semua aturan di server.
// Validasi peran di sini hanya untuk front end. Backend asli WAJIB
// menegakkan aturan yang sama di server.

import { PENGGUNA_TAMBAHAN } from '../mocks/pengguna.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import { PERAN, PERAN_MASTER } from '../constants/peran.js'
import {
  ATURAN_KATA_SANDI,
  DEFAULT_PASSWORD_AWAL,
} from '../constants/keamanan.js'
import { keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { validasiEmail } from './masterDataService.js'
import { getNamaOpd } from './dataMaster.js'
import {
  catatPercobaanSalah,
  cocokKataSandi,
  kunciPercobaan,
  pasangKataSandi,
  pastikanHashPengguna,
  resetPercobaan,
  statusPercobaan,
} from './kataSandi.js'

// Peran yang hanya boleh dibuat atau diubah oleh super_admin.
export const PERAN_DILINDUNGI = ['super_admin', 'admin_balitbang']

function lengkapi(pengguna) {
  // Hash dan salt tidak pernah dikirim ke tampilan.
  const { kataSandiHash, kataSandiGaram, ...sisa } = pengguna
  return {
    ...sisa,
    aktif: pengguna.aktif !== false,
    harusGantiSandi: pengguna.harus_ganti_sandi === true,
    opdNama: getNamaOpd(pengguna.opd),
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

function catatLog(aktor, aksi, keterangan, entitasId = null) {
  catatAktivitasContoh({
    aktor: aktor.aktor ?? aktor.nama,
    aktorId: aktor.email ?? null,
    peran: aktor.peran,
    aksi,
    dokumenId: null,
    jenisEntitas: 'pengguna',
    entitasId,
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
  // Akun baru memakai kata sandi awal tiruan dan wajib menggantinya saat
  // pertama masuk. Backend asli wajib membuat kata sandi sementara acak atau
  // tautan sekali pakai, bukan kata sandi tetap bersama.
  await pasangKataSandi(pengguna, DEFAULT_PASSWORD_AWAL, { wajibGanti: true })
  PENGGUNA_TAMBAHAN.push(pengguna)
  catatLog(
    aktor,
    'tambah_data',
    `Menambah pengguna "${pengguna.nama}" (${pengguna.email}) dengan kata sandi awal; pengguna wajib menggantinya saat pertama masuk.`,
    pengguna.email,
  )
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

// Mengatur ulang kata sandi pengguna ke kata sandi awal tiruan dan menandai
// akun wajib mengganti kata sandi saat berikutnya masuk. Kata sandi tidak
// ditulis ke activity_logs. Backend asli wajib memakai mekanisme reset aman.
export async function aturUlangKataSandi(email, aktor) {
  await tunda()
  pastikanPengelola(aktor)
  const pengguna = cariPengguna(email)
  pastikanBolehKelolaPeran(pengguna.peran, pengguna.peran, aktor)
  await pasangKataSandi(pengguna, DEFAULT_PASSWORD_AWAL, { wajibGanti: true })
  resetPercobaan(kunciPercobaan(pengguna.email))
  catatLog(
    aktor,
    'atur_kata_sandi',
    `Mengatur ulang kata sandi "${pengguna.nama}" (${pengguna.email}) ke kata sandi awal. Pengguna wajib menggantinya saat berikutnya masuk.`,
    pengguna.email,
  )
  return {
    pesan: `Kata sandi "${pengguna.nama}" (${pengguna.email}) diatur ulang ke kata sandi awal. Pengguna wajib menggantinya saat berikutnya masuk.`,
  }
}

// Memeriksa email dan kata sandi saat login. Akun lama yang belum punya hash
// dimigrasikan ke hash kata sandi awal agar tetap bisa masuk.
export async function autentikasiPengguna({ email, kataSandi } = {}) {
  const kunci = keHurufKecil(email)
  const kataSandiMasuk = String(kataSandi ?? '')
  if (!kunci || !kataSandiMasuk) {
    return { berhasil: false, pesan: 'Email dan kata sandi wajib diisi.' }
  }

  const pengguna = PENGGUNA_TAMBAHAN.find(
    (item) => keHurufKecil(item.email) === kunci,
  )
  const pesanGagal =
    'Email atau kata sandi tidak cocok. Periksa kembali data Anda.'
  if (!pengguna) return { berhasil: false, pesan: pesanGagal }
  if (pengguna.aktif === false) {
    return {
      berhasil: false,
      pesan: 'Akun Anda nonaktif. Hubungi Admin Balitbang.',
    }
  }

  const bermigrasi = await pastikanHashPengguna(pengguna)
  if (bermigrasi) simpanDataContoh()

  const cocok = await cocokKataSandi(
    kataSandiMasuk,
    pengguna.kataSandiGaram,
    pengguna.kataSandiHash,
  )
  if (!cocok) return { berhasil: false, pesan: pesanGagal }

  return { berhasil: true, pengguna: pengguna }
}

function cariPenggunaSendiri(aktor) {
  if (!aktor || !aktor.email) {
    throw new Error('Data pengguna tidak ditemukan. Silakan masuk kembali.')
  }
  const pengguna = PENGGUNA_TAMBAHAN.find(
    (item) => keHurufKecil(item.email) === keHurufKecil(aktor.email),
  )
  if (!pengguna) {
    throw new Error('Pengguna tidak ditemukan. Silakan masuk kembali.')
  }
  return pengguna
}

// Validasi aturan kata sandi baru. Dipakai halaman Ubah Kata Sandi dan
// Ganti Kata Sandi Pertama melalui service.
function validasiKataSandiBaru({
  kataSandiLama,
  kataSandiBaru,
  konfirmasiKataSandi,
}) {
  const lama = String(kataSandiLama ?? '')
  const baru = String(kataSandiBaru ?? '')
  const konfirmasi = String(konfirmasiKataSandi ?? '')

  if (!lama) throw new Error('Kata sandi lama wajib diisi.')
  if (!baru) throw new Error('Kata sandi baru wajib diisi.')
  if (baru.length < ATURAN_KATA_SANDI.minimalKarakter) {
    throw new Error(
      `Kata sandi baru minimal ${ATURAN_KATA_SANDI.minimalKarakter} karakter.`,
    )
  }
  if (!/[A-Za-z]/.test(baru) || !/[0-9]/.test(baru)) {
    throw new Error('Kata sandi baru harus memuat huruf dan angka.')
  }
  if (baru === lama) {
    throw new Error('Kata sandi baru tidak boleh sama dengan kata sandi lama.')
  }
  if (baru === DEFAULT_PASSWORD_AWAL) {
    throw new Error('Kata sandi baru tidak boleh sama dengan kata sandi awal.')
  }
  if (!konfirmasi) throw new Error('Konfirmasi kata sandi baru wajib diisi.')
  if (baru !== konfirmasi) {
    throw new Error('Konfirmasi kata sandi baru tidak cocok.')
  }
  return { lama, baru }
}

// Mengubah kata sandi akun sendiri. Percobaan kata sandi lama yang salah
// dibatasi 5 kali beruntun, lalu akun terkunci 1 menit. Backend asli WAJIB
// menerapkan pembatasan percobaan di server.
export async function ubahKataSandi(data = {}, aktor) {
  await tunda()
  const pengguna = cariPenggunaSendiri(aktor)
  const kunci = kunciPercobaan(pengguna.email)
  const status = statusPercobaan(kunci)
  if (status.terkunci) {
    throw new Error(
      `Terlalu banyak percobaan salah. Coba lagi dalam ${status.sisaDetik} detik.`,
    )
  }

  const { lama, baru } = validasiKataSandiBaru(data)
  await pastikanHashPengguna(pengguna)
  const cocok = await cocokKataSandi(
    lama,
    pengguna.kataSandiGaram,
    pengguna.kataSandiHash,
  )
  if (!cocok) {
    const hasil = catatPercobaanSalah(kunci)
    if (hasil.terkunci) {
      throw new Error(
        `Kata sandi lama tidak sesuai. Terlalu banyak percobaan salah; coba lagi dalam ${hasil.sisaDetik} detik.`,
      )
    }
    throw new Error('Kata sandi lama tidak sesuai.')
  }

  await pasangKataSandi(pengguna, baru, { wajibGanti: false })
  resetPercobaan(kunci)
  const logAktor = {
    aktor: aktor.aktor ?? aktor.nama ?? pengguna.nama,
    peran: aktor.peran ?? pengguna.peran,
    email: pengguna.email,
  }
  catatLog(
    logAktor,
    'ubah_kata_sandi',
    `Mengubah kata sandi pengguna "${pengguna.nama}" (${pengguna.email}).`,
    pengguna.email,
  )
  return { pesan: 'Kata sandi berhasil diubah.' }
}
