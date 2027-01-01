import { useState } from 'react'
import {
  Archive,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Globe2,
  RotateCcw,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KartuStatistik from '../../components/ui/KartuStatistik'
import Notifikasi from '../../components/ui/Notifikasi'
import PilihFilter from '../../components/ui/PilihFilter'
import useMuatData from '../../hooks/useMuatData'
import { laporanStatistik, opsiLaporan } from '../../services/laporanService'
import { namaBerkasCsv, unduhCsv } from '../../utils/ekspor'

function GrafikBatang({ judul, keterangan, data, ambilLabel, ambilNilai, kosong }) {
  const maksimal = Math.max(1, ...data.map((item) => ambilNilai(item)))
  return (
    <section className="rounded-card border border-line bg-surface p-5">
      <h2 className="text-sm font-bold text-ink">{judul}</h2>
      {keterangan && <p className="mt-1 text-xs text-ink-muted">{keterangan}</p>}
      {data.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line px-3 py-6 text-center text-xs text-ink-muted">
          {kosong ?? 'Belum ada data untuk ditampilkan.'}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {data.map((item) => {
            const nilai = ambilNilai(item)
            const persen = Math.round((nilai / maksimal) * 100)
            return (
              <li key={`${judul}-${ambilLabel(item)}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="min-w-0 truncate text-xs font-semibold text-ink">
                    {ambilLabel(item)}
                  </span>
                  <span className="shrink-0 text-xs font-bold tabular-nums text-ink">
                    {nilai}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${nilai === 0 ? 0 : Math.max(4, persen)}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

function susunBarisCsv(laporan, filter) {
  const baris = [
    ['Laporan dan Statistik MITRA HUB'],
    ['Tahun', filter.tahun || 'Semua tahun'],
    ['OPD', filter.opd || 'Semua OPD'],
    [],
    ['Ringkasan', 'Jumlah'],
    ['Total dokumen', laporan.ringkasan.total],
    ['Terverifikasi', laporan.ringkasan.terverifikasi],
    ['Menunggu verifikasi', laporan.ringkasan.menungguVerifikasi],
    ['Perlu perbaikan', laporan.ringkasan.perluPerbaikan],
    ['Dipublikasikan', laporan.ringkasan.dipublikasikan],
    ['Diarsipkan', laporan.ringkasan.diarsipkan],
    [
      'OPD aktif mengunggah kajian',
      `${laporan.ringkasan.opdAktifMengunggah} dari ${laporan.ringkasan.opdAktifTotal} OPD aktif`,
    ],
    [],
    ['Dokumen per OPD', 'Jumlah'],
    ...laporan.perOpd.map((item) => [item.nama, item.jumlah]),
    [],
    ['Dokumen per tahun', 'Jumlah'],
    ...laporan.perTahun.map((item) => [item.tahun, item.jumlah]),
    [],
    ['Dokumen per sektor', 'Jumlah'],
    ...laporan.perSektor.map((item) => [item.nama, item.jumlah]),
    [],
    ['Dokumen per jenis kajian', 'Jumlah'],
    ...laporan.perJenis.map((item) => [item.nama, item.jumlah]),
  ]
  return baris
}

export default function LaporanStatistik() {
  const [tahun, setTahun] = useState('')
  const [opd, setOpd] = useState('')
  const [notifikasi, setNotifikasi] = useState(null)

  const { data: opsi } = useMuatData(() => opsiLaporan(), [])
  const { data: laporan, memuat, galat } = useMuatData(
    () => laporanStatistik({ tahun, opd }),
    [tahun, opd],
  )

  const adaFilter = Boolean(tahun || opd)

  const ekspor = () => {
    if (!laporan) return
    // Catatan: ekspor .xlsx asli dan PDF belum tersedia tanpa pustaka khusus
    // atau endpoint backend. CSV dapat dibuka langsung di Excel.
    const namaOpd = opsi?.daftarOpd.find((item) => item.kunci === opd)?.nama ?? ''
    const berhasil = unduhCsv(
      namaBerkasCsv('laporan-statistik-mitra-hub'),
      susunBarisCsv(laporan, { tahun, opd: namaOpd }),
    )
    setNotifikasi(
      berhasil
        ? {
            jenis: 'sukses',
            teks: 'Laporan diunduh dalam format CSV. Berkas dapat dibuka dengan Excel.',
          }
        : { jenis: 'galat', teks: 'Ekspor gagal dijalankan di peramban ini.' },
    )
  }

  const kartu = laporan
    ? [
        {
          label: 'Total Dokumen',
          nilai: laporan.ringkasan.total,
          keterangan: adaFilter ? 'Sesuai filter aktif' : 'Seluruh dokumen kajian',
          Ikon: FileText,
          sorotan: true,
        },
        {
          label: 'Terverifikasi',
          nilai: laporan.ringkasan.terverifikasi,
          keterangan: 'Lolos pemeriksaan Balitbang',
          Ikon: CheckCircle2,
        },
        {
          label: 'Menunggu Verifikasi',
          nilai: laporan.ringkasan.menungguVerifikasi,
          keterangan: 'Kiriman baru dari OPD',
          Ikon: Clock,
        },
        {
          label: 'Perlu Perbaikan',
          nilai: laporan.ringkasan.perluPerbaikan,
          keterangan: 'Dikembalikan ke OPD',
          Ikon: RotateCcw,
        },
        {
          label: 'Dipublikasikan',
          nilai: laporan.ringkasan.dipublikasikan,
          keterangan: 'Tayang di repository',
          Ikon: Globe2,
        },
        {
          label: 'Diarsipkan',
          nilai: laporan.ringkasan.diarsipkan,
          keterangan: 'Tidak lagi ditampilkan aktif',
          Ikon: Archive,
        },
        {
          label: 'OPD Aktif Mengunggah',
          nilai: `${laporan.ringkasan.opdAktifMengunggah}/${laporan.ringkasan.opdAktifTotal}`,
          keterangan: 'OPD aktif dengan kajian terunggah',
          Ikon: Building2,
        },
      ]
    : []

  return (
    <>
      <PageHeader
        label="Laporan dan Statistik"
        judul="Ringkasan statistik kajian daerah"
        keterangan="Angka dihitung langsung dari data dokumen dan data master yang berlaku. Gunakan filter tahun dan OPD untuk melihat periode tertentu."
        aksi={
          <Button Ikon={Download} onClick={ekspor} disabled={!laporan || memuat}>
            Ekspor CSV
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <PilihFilter
          label="Tahun"
          nilai={tahun}
          onUbah={setTahun}
          opsi={(opsi?.daftarTahun ?? []).map((nilaiTahun) => ({
            nilai: String(nilaiTahun),
            label: String(nilaiTahun),
          }))}
          semua="Semua tahun"
        />
        <PilihFilter
          label="OPD"
          nilai={opd}
          onUbah={setOpd}
          opsi={(opsi?.daftarOpd ?? []).map((item) => ({
            nilai: item.kunci,
            label: item.nama,
          }))}
          semua="Semua OPD"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Laporan gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat || !laporan ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Menghitung laporan…
        </div>
      ) : (
        <>
          <section
            aria-label="Ringkasan laporan"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            {kartu.map((item) => (
              <KartuStatistik key={item.label} {...item} />
            ))}
          </section>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <GrafikBatang
              judul="Jumlah dokumen per OPD"
              keterangan="Sebaran kajian menurut organisasi perangkat daerah."
              data={laporan.perOpd}
              ambilLabel={(item) => item.nama}
              ambilNilai={(item) => item.jumlah}
            />
            <GrafikBatang
              judul="Jumlah dokumen per tahun"
              keterangan="Sebaran kajian menurut tahun pelaksanaan."
              data={laporan.perTahun}
              ambilLabel={(item) => String(item.tahun)}
              ambilNilai={(item) => item.jumlah}
            />
            <GrafikBatang
              judul="Jumlah dokumen per sektor"
              keterangan="Sebaran kajian menurut sektor wilayah kajian."
              data={laporan.perSektor}
              ambilLabel={(item) => item.nama}
              ambilNilai={(item) => item.jumlah}
            />
            <GrafikBatang
              judul="Jumlah dokumen per jenis kajian"
              keterangan="Sebaran kajian menurut jenis dokumen."
              data={laporan.perJenis}
              ambilLabel={(item) => item.nama}
              ambilNilai={(item) => item.jumlah}
            />
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Catatan: ekspor .xlsx dan PDF belum tersedia di tahap front end ini. Tombol ekspor
            saat ini menghasilkan berkas CSV yang dapat dibuka di Excel.
          </p>
        </>
      )}
    </>
  )
}
