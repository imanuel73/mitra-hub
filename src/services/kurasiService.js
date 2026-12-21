// Lapisan service Kurasi dan Klasifikasi (Admin Balitbang dan Super Admin).
// Admin hanya boleh memperbaiki sektor, subbidang, jenis dokumen, dan kata
// kunci. Judul, tahun, ringkasan, penyusun, dan berkas tidak diubah di sini.
// Penjagaan peran di service hanya untuk front end; backend asli WAJIB
// menegakkan aturan yang sama di server.

import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { OPD_CONTOH } from '../mocks/opd.js'
import { KATA_KUNCI_CONTOH } from '../mocks/masterData.js'
import { catatAktivitasContoh } from '../mocks/aktivitas.js'
import {
  RIWAYAT_TERSIMPAN,
  riwayatStatusContoh,
} from '../mocks/verifikasiDokumen.js'
import { ambilJenisDokumen, JENIS_DOKUMEN } from '../constants/jenisDokumen.js'
import { ambilSektor, SEKTOR } from '../constants/sektor.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import { simpanDataContoh } from './penyimpananContoh.js'
import {
  cariPenggunaMaster,
  getNamaOpd,
  getNamaPengguna,
} from './dataMaster.js'
import { aktorPengguna, pastikanAdminAlur } from './penjagaAdmin.js'

export const TOTAL_METADATA_KURASI = 10

// Pilihan filter kelengkapan metadata pada daftar kurasi.
export const OPSI_KELENGKAPAN = [
  { nilai: 'lengkap', label: 'Lengkap (10/10)' },
  { nilai: 'belum_lengkap', label: 'Belum lengkap' },
  { nilai: 'tanpa_subbidang', label: 'Tanpa subbidang' },
  { nilai: 'tanpa_kata_kunci', label: 'Tanpa kata kunci' },
  { nilai: 'tanpa_klasifikasi', label: 'Tanpa klasifikasi' },
]

function adaIsi(nilai) {
  return String(nilai ?? '').trim().length > 0
}

function dokumenAktif(dokumen) {
  return (
    dokumen.statusVerifikasi !== 'diarsipkan' &&
    dokumen.statusPublikasi !== 'diarsipkan'
  )
}

/**
 * Menghitung kelengkapan metadata dokumen (10 butir) beserta peringatan
 * untuk subbidang, kata kunci, dan klasifikasi yang belum ada.
 */
export function hitungKelengkapan(dokumen) {
  const sektorValid = Boolean(ambilSektor(dokumen.sektor))
  const jenisValid = Boolean(ambilJenisDokumen(dokumen.jenis))
  const rincian = [
    { kunci: 'judul', label: 'Judul', terisi: adaIsi(dokumen.judul) },
    {
      kunci: 'opd',
      label: 'OPD',
      terisi: Boolean(dokumen.opd) && Boolean(getNamaOpd(dokumen.opd)),
    },
    { kunci: 'tahun', label: 'Tahun', terisi: Boolean(dokumen.tahun) },
    { kunci: 'jenis', label: 'Jenis dokumen', terisi: jenisValid },
    { kunci: 'sektor', label: 'Sektor', terisi: sektorValid },
    { kunci: 'subbidang', label: 'Subbidang', terisi: adaIsi(dokumen.subbidang) },
    { kunci: 'ringkasan', label: 'Ringkasan', terisi: adaIsi(dokumen.ringkasan) },
    { kunci: 'penyusun', label: 'Penyusun', terisi: adaIsi(dokumen.penyusun) },
    {
      kunci: 'kataKunci',
      label: 'Kata kunci',
      terisi: Array.isArray(dokumen.kataKunci) && dokumen.kataKunci.length > 0,
    },
    { kunci: 'sumber', label: 'Sumber', terisi: adaIsi(dokumen.sumber) },
  ]
  const jumlah = rincian.filter((butir) => butir.terisi).length
  const peringatan = []
  if (!adaIsi(dokumen.subbidang)) {
    peringatan.push({ kode: 'tanpa_subbidang', label: 'Belum ada subbidang' })
  }
  if (!Array.isArray(dokumen.kataKunci) || dokumen.kataKunci.length === 0) {
    peringatan.push({ kode: 'tanpa_kata_kunci', label: 'Belum ada kata kunci' })
  }
  if (!sektorValid || !jenisValid) {
    peringatan.push({
      kode: 'tanpa_klasifikasi',
      label: 'Belum ada klasifikasi sektor atau jenis',
    })
  }
  return {
    jumlah,
    total: TOTAL_METADATA_KURASI,
    teks: `${jumlah}/${TOTAL_METADATA_KURASI} lengkap`,
    rincian,
    peringatan,
  }
}

function lengkapiKurasi(dokumen) {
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
    kelengkapan: hitungKelengkapan(dokumen),
  }
}

function cocokCariKurasi(dokumen, kueri) {
  if (!kueri) return true
  const teks = [
    dokumen.judul,
    dokumen.kode,
    dokumen.opdNama,
    dokumen.sektorNama,
    dokumen.jenisNama,
    dokumen.subbidang,
    dokumen.ringkasan,
    dokumen.penyusun,
    ...(dokumen.kataKunci ?? []),
  ]
    .join(' ')
    .toLowerCase()
  return teks.includes(kueri)
}

function cocokKelengkapan(dokumen, pilihan) {
  if (!pilihan) return true
  if (pilihan === 'lengkap') return dokumen.kelengkapan.jumlah === TOTAL_METADATA_KURASI
  if (pilihan === 'belum_lengkap') {
    return dokumen.kelengkapan.jumlah < TOTAL_METADATA_KURASI
  }
  return dokumen.kelengkapan.peringatan.some((item) => item.kode === pilihan)
}

/**
 * Daftar dokumen aktif (bukan Diarsipkan) untuk halaman Kurasi dan
 * Klasifikasi, dengan indikator kelengkapan metadata.
 */
export async function daftarKurasiDokumen({
  pengguna,
  cari = '',
  opd = '',
  sektor = '',
  jenis = '',
  kelengkapan = '',
  halaman = 1,
  perHalaman = 8,
} = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Kurasi dan Klasifikasi')
  const kueri = keHurufKecil(cari)

  const hasil = DOKUMEN_CONTOH.filter(dokumenAktif)
    .map(lengkapiKurasi)
    .filter(
      (dokumen) =>
        cocokCariKurasi(dokumen, kueri) &&
        (!opd || dokumen.opd === opd) &&
        (!sektor || dokumen.sektor === sektor) &&
        (!jenis || dokumen.jenis === jenis) &&
        cocokKelengkapan(dokumen, kelengkapan),
    )
    .sort(
      (a, b) =>
        (new Date(b.tanggalUnggah).getTime() || 0) -
        (new Date(a.tanggalUnggah).getTime() || 0),
    )

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Pilihan filter halaman kurasi dari data master aktif.
 */
export async function opsiKurasi({ pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Kurasi dan Klasifikasi')
  return {
    opd: OPD_CONTOH.filter((item) => item.aktif !== false)
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    sektor: SEKTOR.filter((item) => item.aktif !== false)
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    jenis: JENIS_DOKUMEN.filter((item) => item.aktif !== false)
      .map((item) => ({ nilai: item.kunci, label: item.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    kelengkapan: OPSI_KELENGKAPAN,
  }
}

// --------------------------- Kemungkinan duplikasi ---------------------------

const KATA_UMUM = new Set([
  'dan',
  'atau',
  'di',
  'ke',
  'dari',
  'yang',
  'untuk',
  'pada',
  'dengan',
  'serta',
  'dalam',
  'oleh',
  'sebagai',
  'kajian',
  'studi',
  'analisis',
  'evaluasi',
  'rencana',
  'induk',
  'kota',
  'daerah',
  'mitra',
  'terhadap',
])

function tokenJudul(teks) {
  return new Set(
    String(teks ?? '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((kata) => kata.length > 2 && !KATA_UMUM.has(kata)),
  )
}

function kemiripanJudul(teksA, teksB) {
  const himpunanA = tokenJudul(teksA)
  const himpunanB = tokenJudul(teksB)
  if (himpunanA.size === 0 || himpunanB.size === 0) return 0
  let irisan = 0
  himpunanA.forEach((kata) => {
    if (himpunanB.has(kata)) irisan += 1
  })
  const gabungan = himpunanA.size + himpunanB.size - irisan
  return gabungan === 0 ? 0 : irisan / gabungan
}

function kataKunciSama(daftarA, daftarB) {
  const himpunanB = new Set(
    (daftarB ?? []).map((kata) => keHurufKecil(kata)),
  )
  const hasil = []
  ;(daftarA ?? []).forEach((kata) => {
    const kunci = keHurufKecil(kata)
    if (kunci && himpunanB.has(kunci) && !hasil.includes(kunci)) {
      hasil.push(kunci)
    }
  })
  return hasil
}

/**
 * Mencari dokumen lain yang kemungkinan mirip (judul, kata kunci, OPD,
 * tahun). Kemiripan BUKAN duplikat: tidak menolak atau menghapus dokumen.
 */
export function cariDokumenMirip(dokumen) {
  if (!dokumen) return []
  const kandidat = []

  DOKUMEN_CONTOH.forEach((lain) => {
    if (lain.id === dokumen.id || !dokumenAktif(lain)) return
    let skor = 0
    const alasan = []
    const opdSama = lain.opd === dokumen.opd
    const tahunSama = String(lain.tahun) === String(dokumen.tahun)

    if (opdSama) {
      skor += 1
      alasan.push('OPD sama')
    }
    if (tahunSama) {
      skor += 1
      alasan.push('Tahun sama')
    }
    const kemiripan = kemiripanJudul(dokumen.judul, lain.judul)
    if (kemiripan >= 0.25) {
      skor += 2
      alasan.push('Judul mirip')
    }
    const kataSama = kataKunciSama(dokumen.kataKunci, lain.kataKunci)
    if (kataSama.length > 0) {
      skor += kataSama.length >= 2 ? 3 : 2
      alasan.push(`Kata kunci sama: ${kataSama.join(', ')}`)
    }

    if (skor >= 3 && (opdSama || tahunSama)) {
      kandidat.push({
        id: lain.id,
        kode: lain.kode,
        judul: lain.judul,
        opd: lain.opd,
        opdNama: getNamaOpd(lain.opd) ?? 'OPD tidak dikenal',
        tahun: lain.tahun,
        skor,
        alasan,
      })
    }
  })

  return kandidat.sort(
    (a, b) =>
      b.skor - a.skor || a.judul.localeCompare(b.judul, 'id'),
  )
}

/**
 * Pilihan data master untuk form kurasi: sektor beserta subkategori aktif,
 * jenis dokumen aktif, dan kata kunci standar aktif.
 */
function opsiFormKurasi() {
  return {
    sektor: SEKTOR.filter((sektor) => sektor.aktif !== false)
      .map((sektor) => ({
        nilai: sektor.kunci,
        label: sektor.nama,
        subkategori: (sektor.subkategori ?? [])
          .filter((sub) => sub.aktif !== false)
          .map((sub) => sub.nama),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    jenis: JENIS_DOKUMEN.filter((jenis) => jenis.aktif !== false)
      .map((jenis) => ({ nilai: jenis.kunci, label: jenis.nama }))
      .sort((a, b) => a.label.localeCompare(b.label, 'id')),
    kataKunci: KATA_KUNCI_CONTOH.filter((item) => item.aktif !== false)
      .map((item) => item.kata)
      .sort((a, b) => a.localeCompare(b, 'id')),
  }
}

/**
 * Detail satu dokumen untuk halaman kurasi, termasuk daftar dokumen mirip
 * dan pilihan data master.
 */
export async function detailKurasiDokumen(id, { pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Kurasi dan Klasifikasi')
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen || !dokumenAktif(dokumen)) return null
  return {
    dokumen: lengkapiKurasi(dokumen),
    dokumenMirip: cariDokumenMirip(dokumen),
    opsi: opsiFormKurasi(),
  }
}

function rapikanKataKunci(nilai) {
  const mentah = Array.isArray(nilai)
    ? nilai
    : String(nilai ?? '').split(',')
  const hasil = []
  const terpakai = new Set()
  mentah.forEach((kata) => {
    const bersih = String(kata ?? '').trim()
    const kunci = bersih.toLowerCase()
    if (bersih && !terpakai.has(kunci)) {
      terpakai.add(kunci)
      hasil.push(bersih)
    }
  })
  return hasil
}

/**
 * Menyimpan perubahan klasifikasi: hanya sektor, subbidang, jenis dokumen,
 * dan kata kunci. Perubahan dicatat di riwayat dokumen (nilai lama dan baru)
 * dan activity_logs.
 */
export async function simpanKlasifikasiDokumen(id, data = {}, { pengguna } = {}) {
  await tunda()
  pastikanAdminAlur(pengguna, 'Kurasi dan Klasifikasi')
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === id)
  if (!dokumen) throw new Error('Dokumen tidak ditemukan.')
  if (!dokumenAktif(dokumen)) {
    throw new Error('Dokumen arsip tidak dapat dikurasi.')
  }

  // Hanya empat bidang ini yang boleh berubah; bidang lain diabaikan.
  const sektorBaru = String(data.sektor ?? dokumen.sektor ?? '').trim()
  const sektor = ambilSektor(sektorBaru)
  if (!sektor) throw new Error('Sektor kajian tidak ditemukan.')
  if (sektor.aktif === false && sektorBaru !== dokumen.sektor) {
    throw new Error('Sektor kajian tidak aktif dan tidak dapat dipilih.')
  }

  const jenisBaru = String(data.jenis ?? dokumen.jenis ?? '').trim()
  const jenis = ambilJenisDokumen(jenisBaru)
  if (!jenis) throw new Error('Jenis dokumen tidak ditemukan.')
  if (jenis.aktif === false && jenisBaru !== dokumen.jenis) {
    throw new Error('Jenis dokumen tidak aktif dan tidak dapat dipilih.')
  }

  const subbidangBaru = String(
    data.subbidang !== undefined ? data.subbidang : dokumen.subbidang ?? '',
  ).trim()
  const subbidangLamaTersimpan =
    subbidangBaru === (dokumen.subbidang ?? '') && sektorBaru === dokumen.sektor
  if (subbidangBaru && !subbidangLamaTersimpan) {
    const subAktif = (sektor.subkategori ?? []).filter(
      (sub) => sub.aktif !== false,
    )
    if (!subAktif.some((sub) => sub.nama === subbidangBaru)) {
      throw new Error(
        'Subbidang harus dipilih dari subkategori aktif sektor yang dipilih.',
      )
    }
  }

  const kataKunciBaru = rapikanKataKunci(
    data.kataKunci !== undefined ? data.kataKunci : dokumen.kataKunci,
  )
  if (kataKunciBaru.length > 20) {
    throw new Error('Kata kunci maksimal 20 butir.')
  }
  if (kataKunciBaru.some((kata) => kata.length > 60)) {
    throw new Error('Setiap kata kunci maksimal 60 karakter.')
  }

  const sektorLama = dokumen.sektor
  const subbidangLama = dokumen.subbidang ?? ''
  const jenisLama = dokumen.jenis
  const kataKunciLama = Array.isArray(dokumen.kataKunci)
    ? [...dokumen.kataKunci]
    : []

  const samaKataKunci =
    kataKunciLama.length === kataKunciBaru.length &&
    kataKunciLama.every(
      (kata, indeks) => keHurufKecil(kata) === keHurufKecil(kataKunciBaru[indeks]),
    )
  const adaPerubahan =
    sektorBaru !== sektorLama ||
    subbidangBaru !== subbidangLama ||
    jenisBaru !== jenisLama ||
    !samaKataKunci
  if (!adaPerubahan) {
    throw new Error('Tidak ada perubahan klasifikasi untuk disimpan.')
  }

  const perubahan = []
  if (sektorBaru !== sektorLama) {
    perubahan.push({
      bidang: 'sektor',
      lama: ambilSektor(sektorLama)?.nama ?? sektorLama ?? '',
      baru: sektor.nama,
    })
  }
  if (subbidangBaru !== subbidangLama) {
    perubahan.push({
      bidang: 'subbidang',
      lama: subbidangLama,
      baru: subbidangBaru,
    })
  }
  if (jenisBaru !== jenisLama) {
    perubahan.push({
      bidang: 'jenis',
      lama: ambilJenisDokumen(jenisLama)?.nama ?? jenisLama ?? '',
      baru: jenis.nama,
    })
  }
  if (!samaKataKunci) {
    perubahan.push({
      bidang: 'kataKunci',
      lama: kataKunciLama.join(', '),
      baru: kataKunciBaru.join(', '),
    })
  }

  Object.assign(dokumen, {
    sektor: sektorBaru,
    subbidang: subbidangBaru,
    jenis: jenisBaru,
    kataKunci: kataKunciBaru,
  })

  const { aktor, aktorId, peran } = aktorPengguna(pengguna)
  const labelBidang = {
    sektor: 'Sektor',
    subbidang: 'Subbidang',
    jenis: 'Jenis dokumen',
    kataKunci: 'Kata kunci',
  }
  const rincian = perubahan
    .map(
      (item) =>
        `${labelBidang[item.bidang]}: "${item.lama || '-'}" menjadi "${item.baru || '-'}"`,
    )
    .join('; ')
  const keterangan = `Mengubah klasifikasi dokumen. ${rincian}.`

  if (!RIWAYAT_TERSIMPAN[dokumen.id]) {
    RIWAYAT_TERSIMPAN[dokumen.id] = salin(riwayatStatusContoh(dokumen))
  }
  RIWAYAT_TERSIMPAN[dokumen.id].unshift({
    id: `${dokumen.id}-kurasi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    waktu: new Date().toISOString(),
    aktor,
    aktorId,
    peran,
    aksi: 'kurasi',
    keterangan,
    statusLama: dokumen.statusVerifikasi,
    statusBaru: dokumen.statusVerifikasi,
    perubahan,
  })

  catatAktivitasContoh({
    aktor,
    aktorId,
    peran,
    aksi: 'kurasi',
    dokumenId: dokumen.id,
    jenisEntitas: 'dokumen',
    entitasId: dokumen.id,
    keterangan,
    perubahan,
  })
  simpanDataContoh()

  return lengkapiKurasi(dokumen)
}
