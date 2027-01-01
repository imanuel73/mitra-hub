// Lapisan service riwayat aktivitas (audit trail) memakai data contoh.
// Riwayat bersifat HANYA BACA: modul ini tidak menyediakan fungsi ubah atau
// hapus. Backend asli wajib menyimpan log secara append-only dan menolak
// perubahan atau penghapusan dari pengguna biasa.

import { AKTIVITAS_CONTOH } from '../mocks/aktivitas.js'
import { DOKUMEN_CONTOH } from '../mocks/dokumen.js'
import { PERAN } from '../constants/peran.js'
import {
  AKSI_AKTIVITAS,
  JENIS_ENTITAS_AKTIVITAS,
  ambilAksi,
  tentukanJenisEntitas,
} from '../constants/aktivitas.js'
import { buatHalaman, keHurufKecil, salin, tunda } from './pembantu.js'
import './penyimpananContoh.js'
import { cariPenggunaMaster, getNamaPengguna } from './dataMaster.js'

function lengkapi(aktivitas) {
  const dokumen = DOKUMEN_CONTOH.find((item) => item.id === aktivitas.dokumenId)
  const jenisEntitas = tentukanJenisEntitas(aktivitas)
  const aktorId =
    aktivitas.aktorId ?? cariPenggunaMaster(aktivitas.aktor)?.email ?? null
  return {
    ...aktivitas,
    aktorId,
    // Nama pelaku di tabel memakai nama terkini dari data master; teks
    // deskripsi aktivitas tetap historis.
    aktor: getNamaPengguna(aktorId ?? aktivitas.aktor) ?? aktivitas.aktor,
    jenisEntitas,
    jenisEntitasLabel: JENIS_ENTITAS_AKTIVITAS[jenisEntitas] ?? jenisEntitas,
    dokumen: dokumen
      ? { id: dokumen.id, kode: dokumen.kode, judul: dokumen.judul }
      : null,
    opd: dokumen?.opd ?? null,
    peranLabel: PERAN[aktivitas.peran]?.label ?? aktivitas.peran,
  }
}

function urutTerbaru(daftar) {
  return daftar
    .slice()
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))
}

function awalHari(tanggal) {
  const waktu = new Date(`${tanggal}T00:00:00`)
  return Number.isNaN(waktu.getTime()) ? null : waktu.getTime()
}

function akhirHari(tanggal) {
  const waktu = new Date(`${tanggal}T23:59:59.999`)
  return Number.isNaN(waktu.getTime()) ? null : waktu.getTime()
}

export async function aktivitasTerbaru({ batas = 8, opd = '' } = {}) {
  await tunda()
  return urutTerbaru(AKTIVITAS_CONTOH.map(lengkapi))
    .filter((aktivitas) => !opd || aktivitas.opd === opd)
    .slice(0, batas)
    .map((aktivitas) => salin(aktivitas))
}

export async function jumlahAktivitasHariIni() {
  await tunda()
  const hariIni = new Date().toDateString()
  return AKTIVITAS_CONTOH.filter(
    (aktivitas) => new Date(aktivitas.waktu).toDateString() === hariIni,
  ).length
}

/**
 * Daftar riwayat aktivitas untuk halaman audit trail (hanya baca).
 * Filter: pencarian, pengguna, tindakan, jenis entitas, rentang tanggal.
 */
export async function daftarAktivitas({
  cari = '',
  pengguna = '',
  aksi = '',
  jenisEntitas = '',
  dari = '',
  sampai = '',
  halaman = 1,
  perHalaman = 10,
} = {}) {
  await tunda()
  const kueri = keHurufKecil(cari)
  const batasAwal = dari ? awalHari(dari) : null
  const batasAkhir = sampai ? akhirHari(sampai) : null

  const hasil = AKTIVITAS_CONTOH.map(lengkapi)
    .filter((aktivitas) => {
      if (pengguna && aktivitas.aktor !== pengguna) return false
      if (aksi && aktivitas.aksi !== aksi) return false
      if (jenisEntitas && aktivitas.jenisEntitas !== jenisEntitas) return false
      const waktu = new Date(aktivitas.waktu).getTime()
      if (batasAwal !== null && waktu < batasAwal) return false
      if (batasAkhir !== null && waktu > batasAkhir) return false
      if (!kueri) return true
      const teks = [
        aktivitas.aktor,
        aktivitas.peranLabel,
        aktivitas.aksi,
        ambilAksi(aktivitas.aksi).label,
        aktivitas.jenisEntitasLabel,
        aktivitas.keterangan,
        aktivitas.dokumen?.kode,
        aktivitas.dokumen?.judul,
      ]
        .join(' ')
        .toLowerCase()
      return teks.includes(kueri)
    })
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))

  return buatHalaman(hasil, { halaman, perHalaman })
}

/**
 * Pilihan filter untuk halaman riwayat aktivitas. Pilihan pengguna diambil
 * dari nama pengguna yang tercatat pada riwayat.
 */
export async function opsiFilterAktivitas() {
  await tunda()
  const penggunaMap = new Map()
  AKTIVITAS_CONTOH.forEach((aktivitas) => {
    const aktor = lengkapi(aktivitas).aktor
    if (aktor && !penggunaMap.has(aktor)) {
      penggunaMap.set(aktor, {
        nilai: aktor,
        label: `${aktor} — ${PERAN[aktivitas.peran]?.label ?? aktivitas.peran}`,
      })
    }
  })
  return {
    pengguna: [...penggunaMap.values()].sort((a, b) =>
      a.label.localeCompare(b.label, 'id'),
    ),
    aksi: Object.entries(AKSI_AKTIVITAS).map(([kunci, item]) => ({
      nilai: kunci,
      label: item.label,
    })),
    jenisEntitas: Object.entries(JENIS_ENTITAS_AKTIVITAS).map(
      ([kunci, label]) => ({ nilai: kunci, label }),
    ),
  }
}
