// Lapisan service dokumen (SESI 4). Masih memakai data contoh di src/mocks.
// Semua fungsi mengembalikan Promise agar mudah diganti panggilan HTTP.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import { RIWAYAT_TERSIMPAN } from '../mocks/verifikasiDokumen.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import { cekAksesRepository } from '../utils/aksesRepository.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import { simpanBerkas } from './penyimpananBerkas.js'
import { catatPerubahanStatus } from './verifikasiService.js'
import { cariPenggunaMaster, getNamaOpd, getNamaPengguna } from './dataMaster.js'
import {
  catatNotifikasi,
  penerimaAdmin,
  penerimaOpd,
  penerimaVerifikator,
} from './notifikasiService.js'
import {
  ambilJenisDokumen,
  daftarJenisAktif,
} from '../constants/jenisDokumen.js'
import { ambilSektor, daftarSektorAktif } from '../constants/sektor.js'

function opdDariKunci(kunci) {
  return OPD_CONTOH.find((opd) => opd.kunci === kunci) ?? null
}

function lengkapi(dokumen) {
  const opd = opdDariKunci(dokumen.opd)
  const pengunggahId =
    dokumen.pengunggahId ?? cariPenggunaMaster(dokumen.pengunggah)?.email ?? null
  const verifikatorId =
    dokumen.verifikatorId ?? cariPenggunaMaster(dokumen.verifikator)?.email ?? null
  return {
    ...dokumen,
    opdData: opd ? { ...opd } : null,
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
  statusDalam = [],
  opd = '',
  verifikator = '',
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
      (statusDalam.length === 0 ||
        statusDalam.includes(dokumen.statusVerifikasi)) &&
      (!statusPublikasi || dokumen.statusPublikasi === statusPublikasi) &&
      (!opd || dokumen.opd === opd) &&
      (!verifikator ||
        lengkapi(dokumen).verifikator === verifikator ||
        dokumen.verifikatorId === verifikator ||
        dokumen.verifikator === verifikator) &&
      (!tahun || String(dokumen.tahun) === String(tahun)),
  ).sort((a, b) => bandingkan(a, b, urutan, arah))

  return buatHalaman(hasil.map(lengkapi), { halaman, perHalaman })
}

// Dokumen yang masuk antrean Balitbang: kiriman baru dan kiriman ulang.
export const STATUS_MASUK = ['menunggu_verifikasi', 'diajukan_kembali']

/**
 * Daftar dokumen masuk dengan pencarian, filter, dan halaman.
 */
export async function daftarDokumenMasuk(opsi = {}) {
  return daftarDokumen({ ...opsi, statusDalam: STATUS_MASUK })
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

const STATUS_BOLEH_DIUBAH_OPD = ['draft', 'perlu_perbaikan']

function buatKode(tahun) {
  const awalan = `KJN-${tahun}-`
  const nomorTerpakai = DOKUMEN_CONTOH.map((dokumen) => dokumen.kode)
    .filter((kode) => kode.startsWith(awalan))
    .map((kode) => Number(kode.slice(awalan.length)))
    .filter((nomor) => Number.isFinite(nomor))

  let urutan = (nomorTerpakai.length ? Math.max(...nomorTerpakai) : 0) + 1
  let kode = `${awalan}${String(urutan).padStart(3, '0')}`
  while (DOKUMEN_CONTOH.some((dokumen) => dokumen.kode === kode)) {
    urutan += 1
    kode = `${awalan}${String(urutan).padStart(3, '0')}`
  }
  return kode
}

function rapikanKataKunci(nilai) {
  const daftar = Array.isArray(nilai) ? nilai : String(nilai ?? '').split(',')
  return daftar.map((kata) => String(kata).trim()).filter(Boolean)
}

function ambilBlobBerkas(nilai) {
  if (!nilai || typeof Blob === 'undefined') return null
  if (nilai instanceof Blob) return nilai
  if (nilai.berkas instanceof Blob) return nilai.berkas
  return null
}

/**
 * Menyiapkan metadata berkas dokumen. Bila berkas berupa File/Blob asli,
 * berkas disimpan di IndexedDB dan dokumen hanya menyimpan file_id.
 * Backend asli WAJIB memakai penyimpanan aman dan validasi di server.
 */
async function siapkanBerkasDokumen(berkas, berkasLama = null) {
  if (!berkas) return berkasLama ? salin(berkasLama) : null
  const blob = ambilBlobBerkas(berkas)
  const nama = String(berkas.nama ?? berkas.name ?? berkasLama?.nama ?? '').trim()
  const tipe = String(berkas.tipe ?? berkas.type ?? berkasLama?.tipe ?? '').trim()
  const ukuran = Number(berkas.ukuran ?? berkas.size ?? berkasLama?.ukuran ?? 0) || 0

  if (blob) {
    // Berkas asli disimpan di IndexedDB (bukan localStorage) dan diacu file_id.
    const file_id = await simpanBerkas(blob, { nama, tipe })
    return { nama, ukuran: Number(blob.size) || ukuran, tipe, file_id }
  }

  const fileId =
    berkas.file_id ??
    berkas.fileId ??
    (berkasLama?.file_id && nama === berkasLama.nama ? berkasLama.file_id : null)
  return { nama, ukuran, tipe, ...(fileId ? { file_id: fileId } : {}) }
}

/**
 * Menyimpan dokumen baru milik OPD. Status awal selalu Draft atau
 * Menunggu Verifikasi; dokumen tidak pernah langsung terverifikasi.
 */
export async function buatDokumen(data) {
  await tunda()
  const tahun = Number(data.tahun) || new Date().getFullYear()
  const jenis = ambilJenisDokumen(data.jenis)
  if (!jenis || jenis.aktif === false) {
    throw new Error('Jenis dokumen tidak tersedia atau sudah nonaktif.')
  }
  const sektor = ambilSektor(data.sektor)
  if (!sektor || sektor.aktif === false) {
    throw new Error('Sektor kajian tidak tersedia atau sudah nonaktif.')
  }
  const diajukan = data.statusVerifikasi === 'menunggu_verifikasi'
  const dokumen = {
    id: `dok-baru-${Date.now()}`,
    kode: buatKode(tahun),
    judul: String(data.judul ?? '').trim(),
    opd: data.opd,
    jenis: data.jenis,
    sektor: data.sektor,
    subbidang: String(data.subbidang ?? '').trim(),
    tahun,
    lokasi: String(data.lokasi ?? '').trim(),
    penyusun: String(data.penyusun ?? '').trim(),
    ringkasan: String(data.ringkasan ?? '').trim(),
    kataKunci: rapikanKataKunci(data.kataKunci),
    sumber: String(data.sumber ?? '').trim(),
    tingkatAkses: data.tingkatAkses,
    izinUnduh: Boolean(data.izinUnduh),
    statusVerifikasi: diajukan ? 'menunggu_verifikasi' : 'draft',
    statusPublikasi: 'belum_dipublikasikan',
    pengunggah: data.pengunggah ?? '',
    pengunggahId:
      data.pengunggahId ?? cariPenggunaMaster(data.pengunggah)?.email ?? null,
    tanggalUnggah: new Date().toISOString(),
    verifikator: null,
    catatanVerifikasi: null,
    berkas: await siapkanBerkasDokumen(data.berkas ?? null),
  }

  DOKUMEN_CONTOH.unshift(dokumen)

  // Riwayat status awal: setiap dokumen baru selalu punya entri unggah,
  // dan bila langsung dikirim juga punya entri kirim. Bentuk entri sama
  // dengan yang ditulis catatPerubahanStatus.
  const aktor = data.pengunggah ?? 'Operator OPD'
  const aktorId = dokumen.pengunggahId
  const waktuUnggah = dokumen.tanggalUnggah
  const riwayatAwal = [
    {
      id: `${dokumen.id}-unggah-${Date.now()}`,
      waktu: waktuUnggah,
      aktor,
      aktorId,
      peran: 'opd',
      aksi: 'unggah',
      keterangan: 'Mengunggah dokumen kajian.',
      statusLama: null,
      statusBaru: 'draft',
    },
  ]
  if (diajukan) {
    riwayatAwal.unshift({
      id: `${dokumen.id}-kirim-${Date.now()}`,
      waktu: new Date(Date.now() + 1).toISOString(),
      aktor,
      aktorId,
      peran: 'opd',
      aksi: 'kirim',
      keterangan: 'Mengirim dokumen untuk diverifikasi.',
      statusLama: 'draft',
      statusBaru: 'menunggu_verifikasi',
    })
  }
  RIWAYAT_TERSIMPAN[dokumen.id] = riwayatAwal

  catatAktivitasContoh({
    aktor,
    peran: 'opd',
    aksi: diajukan ? 'kirim' : 'unggah',
    dokumenId: dokumen.id,
    keterangan: diajukan
      ? 'Mengirim dokumen untuk diverifikasi.'
      : 'Menyimpan dokumen sebagai draft.',
  })

  if (diajukan) {
    const opdNama = getNamaOpd(dokumen.opd) ?? 'OPD'
    catatNotifikasi({
      penerima: penerimaAdmin(),
      jenis: 'dokumen_baru',
      judul: 'Dokumen baru dikirim OPD',
      pesan: `${opdNama} mengirim dokumen ${dokumen.kode} untuk diverifikasi.`,
      tautan: `/balitbang/dokumen/${dokumen.id}`,
      aktorId: dokumen.pengunggahId,
    })
    catatNotifikasi({
      penerima: penerimaOpd(dokumen.opd),
      jenis: 'dokumen_dikirim',
      judul: 'Dokumen berhasil dikirim',
      pesan: `Dokumen ${dokumen.kode} berhasil dikirim untuk verifikasi.`,
      tautan: `/opd/dokumen/${dokumen.id}`,
      aktorId: dokumen.pengunggahId,
    })
  }
  simpanDataContoh()

  return lengkapi(dokumen)
}

/**
 * Mengirim draft atau dokumen yang sudah diperbaiki ke antrean verifikasi.
 */
export async function kirimDokumen(id, { aktor = 'Operator OPD' } = {}) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')

  const bolehKirim = ['draft', 'perlu_perbaikan']
  if (!bolehKirim.includes(dokumen.statusVerifikasi)) {
    throw new Error('Dokumen ini tidak dapat dikirim pada status sekarang.')
  }

  const diajukanKembali = dokumen.statusVerifikasi === 'perlu_perbaikan'
  dokumen.tanggalDiajukan = new Date().toISOString()

  // Setiap pengiriman menulis entri riwayat status lewat satu jalur yang
  // sama dengan perubahan status lainnya.
  catatPerubahanStatus(dokumen, {
    statusBaru: diajukanKembali ? 'diajukan_kembali' : 'menunggu_verifikasi',
    aksi: diajukanKembali ? 'ajukan_kembali' : 'kirim',
    aktor,
    peran: 'opd',
    keterangan: diajukanKembali
      ? 'Mengirim ulang dokumen setelah perbaikan.'
      : 'Mengirim dokumen untuk diverifikasi.',
  })

  const opdNama = getNamaOpd(dokumen.opd) ?? 'OPD'
  const aktorId = cariPenggunaMaster(aktor)?.email ?? null
  catatNotifikasi({
    penerima: penerimaAdmin(),
    jenis: diajukanKembali ? 'dokumen_diajukan_kembali' : 'dokumen_baru',
    judul: diajukanKembali
      ? 'Dokumen diajukan kembali'
      : 'Dokumen baru dikirim OPD',
    pesan: diajukanKembali
      ? `${opdNama} mengajukan kembali dokumen ${dokumen.kode} setelah perbaikan.`
      : `${opdNama} mengirim dokumen ${dokumen.kode} untuk diverifikasi.`,
    tautan: `/balitbang/dokumen/${dokumen.id}`,
    aktorId,
  })
  if (diajukanKembali) {
    const verifikatorId =
      dokumen.verifikatorId ??
      cariPenggunaMaster(dokumen.verifikator)?.email ??
      null
    catatNotifikasi({
      penerima: penerimaVerifikator(verifikatorId),
      jenis: 'dokumen_diajukan_kembali',
      judul: 'Dokumen yang Anda kembalikan telah diajukan kembali',
      pesan: `${opdNama} mengajukan kembali dokumen ${dokumen.kode} yang Anda kembalikan.`,
      tautan: `/verifikator/dokumen/${dokumen.id}`,
      aktorId,
    })
  }
  catatNotifikasi({
    penerima: penerimaOpd(dokumen.opd),
    jenis: 'dokumen_dikirim',
    judul: diajukanKembali
      ? 'Dokumen berhasil diajukan kembali'
      : 'Dokumen berhasil dikirim',
    pesan: diajukanKembali
      ? `Dokumen ${dokumen.kode} berhasil diajukan kembali untuk verifikasi.`
      : `Dokumen ${dokumen.kode} berhasil dikirim untuk verifikasi.`,
    tautan: `/opd/dokumen/${dokumen.id}`,
    aktorId,
  })

  return lengkapi(dokumen)
}

/**
 * OPD memperbarui metadata dan/atau berkas miliknya sendiri.
 * Hanya boleh pada status Draft atau Perlu Perbaikan.
 */
export async function perbaruiDokumenOpd(id, data, { aktor, opd } = {}) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')
  if (!opd || dokumen.opd !== opd) {
    throw new Error('Anda hanya dapat mengubah dokumen milik OPD Anda sendiri.')
  }
  if (!STATUS_BOLEH_DIUBAH_OPD.includes(dokumen.statusVerifikasi)) {
    throw new Error(
      'Dokumen hanya dapat diubah pada status Draft atau Perlu Perbaikan.',
    )
  }

  const judul = String(data.judul ?? '').trim()
  if (!judul) throw new Error('Judul kajian wajib diisi.')
  if (!String(data.tahun ?? '').trim()) throw new Error('Tahun kajian wajib dipilih.')
  if (!data.jenis) throw new Error('Jenis dokumen wajib dipilih.')
  if (!data.sektor) throw new Error('Sektor kajian wajib dipilih.')
  if (!String(data.lokasi ?? '').trim()) throw new Error('Lokasi kajian wajib diisi.')
  if (!String(data.ringkasan ?? '').trim()) throw new Error('Ringkasan wajib diisi.')
  const kataKunci = rapikanKataKunci(data.kataKunci)
  if (!kataKunci.length) throw new Error('Isi minimal satu kata kunci.')
  if (!String(data.sumber ?? '').trim()) throw new Error('Sumber dokumen wajib diisi.')
  if (!data.tingkatAkses) throw new Error('Status akses wajib dipilih.')

  const jenisBaru = ambilJenisDokumen(data.jenis)
  if (!jenisBaru || (jenisBaru.aktif === false && data.jenis !== dokumen.jenis)) {
    throw new Error('Jenis dokumen tidak tersedia atau sudah nonaktif.')
  }
  const sektorBaru = ambilSektor(data.sektor)
  if (!sektorBaru || (sektorBaru.aktif === false && data.sektor !== dokumen.sektor)) {
    throw new Error('Sektor kajian tidak tersedia atau sudah nonaktif.')
  }

  const berkasBaru = data.berkas
    ? await siapkanBerkasDokumen(data.berkas, dokumen.berkas)
    : dokumen.berkas

  Object.assign(dokumen, {
    judul,
    tahun: Number(data.tahun) || dokumen.tahun,
    jenis: data.jenis,
    sektor: data.sektor,
    subbidang: String(data.subbidang ?? '').trim(),
    lokasi: String(data.lokasi ?? '').trim(),
    penyusun: String(data.penyusun ?? '').trim(),
    ringkasan: String(data.ringkasan ?? '').trim(),
    kataKunci,
    sumber: String(data.sumber ?? '').trim(),
    tingkatAkses: data.tingkatAkses,
    izinUnduh: Boolean(data.izinUnduh),
    berkas: berkasBaru ? salin(berkasBaru) : null,
  })

  catatAktivitasContoh({
    aktor: aktor || 'Operator OPD',
    peran: 'opd',
    aksi: 'ubah',
    dokumenId: dokumen.id,
    keterangan: data.berkas
      ? 'Memperbarui metadata dan mengunggah ulang berkas.'
      : 'Memperbarui metadata dokumen.',
  })
  simpanDataContoh()

  return lengkapi(dokumen)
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

// ---------------------------------------------------------------------------
// Repository publik + pencarian (SESI 9)
// Backend asli WAJIB menjalankan penyaringan hak akses yang sama di server.
// ---------------------------------------------------------------------------

// Dokumen yang sudah lolos aturan tampil di repository untuk pengguna ini.
// Bentuk data: dokumen lengkap + properti `akses`.
function dokumenRepositoryUntuk(dokumen, pengguna) {
  const akses = cekAksesRepository(dokumen, pengguna)
  if (!akses.terlihat) return null
  return { ...lengkapi(dokumen), akses }
}

function cocokCariRepository(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.opdNama,
    String(dokumen.tahun ?? ''),
    ambilJenisDokumen(dokumen.jenis)?.nama,
    ambilSektor(dokumen.sektor)?.nama,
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

function semuaDokumenRepository(pengguna) {
  return DOKUMEN_CONTOH.map((dokumen) => dokumenRepositoryUntuk(dokumen, pengguna)).filter(
    Boolean,
  )
}

function urutkanRepository(daftar, urutan) {
  if (urutan === 'judul') {
    return daftar.sort((a, b) =>
      String(a.judul).localeCompare(String(b.judul), 'id', {
        sensitivity: 'base',
      }),
    )
  }
  if (urutan === 'tahun') {
    return daftar.sort(
      (a, b) =>
        (Number(b.tahun) || 0) - (Number(a.tahun) || 0) ||
        String(a.judul).localeCompare(String(b.judul), 'id'),
    )
  }
  // 'terbaru': tanggal publikasi, lalu tanggal unggah.
  const waktu = (dokumen) =>
    new Date(dokumen.tanggalPublikasi ?? dokumen.tanggalUnggah).getTime() || 0
  return daftar.sort((a, b) => waktu(b) - waktu(a))
}

/**
 * Daftar dokumen repository publik sesuai hak akses pengguna.
 * pengguna: { peran, opd, email } atau null untuk tamu.
 */
export async function daftarRepositoryDokumen({
  cari = '',
  opd = '',
  tahun = '',
  jenis = '',
  sektor = '',
  lokasi = '',
  kataKunci = '',
  urutan = 'terbaru',
  halaman = 1,
  perHalaman = 8,
  pengguna = null,
} = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  const kataKunciDicari = keHurufKecil(kataKunci)

  const hasil = semuaDokumenRepository(pengguna)
    .filter(
      (dokumen) =>
        cocokCariRepository(dokumen, kueri) &&
        (!opd || dokumen.opd === opd) &&
        (!tahun || String(dokumen.tahun) === String(tahun)) &&
        (!jenis || dokumen.jenis === jenis) &&
        (!sektor || dokumen.sektor === sektor) &&
        (!lokasi || dokumen.lokasi === lokasi) &&
        (!kataKunciDicari ||
          (dokumen.kataKunci ?? []).some(
            (kata) => keHurufKecil(kata) === kataKunciDicari,
          )),
    )

  urutkanRepository(hasil, urutan)
  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Detail dokumen publik. Mengembalikan null bila dokumen tidak ada atau
 * tidak boleh dilihat pengguna ini.
 */
export async function detailRepositoryDokumen(id, { pengguna = null } = {}) {
  await tunda()
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) return null
  return dokumenRepositoryUntuk(dokumen, pengguna)
}

/**
 * Statistik untuk halaman depan (hanya dokumen yang boleh dilihat publik).
 */
export async function statistikRepository() {
  await tunda()
  const daftar = semuaDokumenRepository(null)
  return {
    dokumenDipublikasikan: daftar.length,
    jumlahOpd: new Set(daftar.map((dokumen) => dokumen.opd)).size,
    jumlahSektor: new Set(daftar.map((dokumen) => dokumen.sektor)).size,
  }
}

/**
 * Pilihan filter yang tersedia untuk pengguna ini, dari data yang boleh dilihat.
 */
export async function opsiFilterRepository({ pengguna = null } = {}) {
  await tunda()
  const daftar = semuaDokumenRepository(pengguna)
  const kataKunci = new Set()
  daftar.forEach((dokumen) => {
    ;(dokumen.kataKunci ?? []).forEach((kata) => kataKunci.add(kata))
  })

  // Pilihan OPD, jenis, dan sektor dibaca dari data master yang dikelola
  // admin (satu sumber), hanya yang aktif.
  return {
    opd: OPD_CONTOH.filter((opd) => opd.aktif !== false)
      .map((opd) => ({ nilai: opd.kunci, label: opd.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    jenis: daftarJenisAktif()
      .map((jenis) => ({ nilai: jenis.kunci, label: jenis.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    sektor: daftarSektorAktif()
      .map((sektor) => ({ nilai: sektor.kunci, label: sektor.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    tahun: [...new Set(daftar.map((dokumen) => dokumen.tahun))].sort(
      (a, b) => b - a,
    ),
    lokasi: [...new Set(daftar.map((dokumen) => dokumen.lokasi))].sort(
      (a, b) => a.localeCompare(b, 'id'),
    ),
    kataKunci: [...kataKunci].sort((a, b) => a.localeCompare(b, 'id')),
  }
}

// Ekspor tambahan untuk pengujian layanan tanpa memuat ulang modul.
export const _internal = { opdDariKunci, cocokCari }
