import { useNavigate } from 'react-router-dom'
import { Eye, Inbox } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import PesanKosong from '../../components/ui/PesanKosong'
import StatusUsulanBadge from '../../components/ui/StatusUsulanBadge'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { daftarUsulanDiteruskanOpd } from '../../services/usulanService'
import { formatTanggal } from '../../utils/tanggal'

export default function UsulanDiteruskan() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()

  const { data, memuat, galat } = useMuatData(
    () => daftarUsulanDiteruskanOpd({ pengguna }),
    [pengguna?.peran, pengguna?.email, pengguna?.opd],
  )

  const daftar = Array.isArray(data) ? data : []

  const kolom = [
    {
      kunci: 'kode',
      label: 'Kode',
      nilai: (baris) => baris.kode,
      render: (baris) => (
        <span className="whitespace-nowrap text-xs font-bold tracking-wide text-ink">
          {baris.kode}
        </span>
      ),
    },
    {
      kunci: 'ringkasan',
      label: 'Ringkasan usulan',
      nilai: (baris) => baris.ringkasan,
      render: (baris) => (
        <p className="max-w-xs min-w-0 text-xs leading-snug text-ink">
          {baris.ringkasan}
        </p>
      ),
    },
    {
      kunci: 'nama',
      label: 'Pengusul',
      nilai: (baris) => baris.nama,
      render: (baris) => (
        <p className="max-w-36 min-w-0 text-xs font-semibold text-ink">{baris.nama}</p>
      ),
    },
    {
      kunci: 'instansi',
      label: 'Instansi',
      nilai: (baris) => baris.instansi,
      render: (baris) => (
        <span className="block max-w-40 text-xs leading-snug">
          {baris.instansi || '—'}
        </span>
      ),
    },
    {
      kunci: 'tanggalDiteruskan',
      label: 'Tanggal diteruskan',
      nilai: (baris) =>
        new Date(baris.tanggalDiteruskan ?? baris.tanggalDiperbarui ?? baris.tanggalKirim).getTime() || 0,
      render: (baris) => (
        <span className="whitespace-nowrap text-xs">
          {formatTanggal(baris.tanggalDiteruskan ?? baris.tanggalDiperbarui ?? baris.tanggalKirim)}
        </span>
      ),
    },
    {
      kunci: 'status',
      label: 'Status tanggapan',
      nilai: (baris) => baris.statusLabel,
      render: (baris) => <StatusUsulanBadge status={baris.status} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) => (
        <Button
          varian="halus"
          ukuran="kecil"
          Ikon={Eye}
          onClick={() => navigate(`/opd/usulan-diteruskan/${baris.id}`)}
          aria-label={`Lihat detail usulan ${baris.kode}`}
        >
          Detail
        </Button>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Usulan Diteruskan"
        judul="Usulan yang diteruskan kepada OPD Anda"
        keterangan="Daftar usulan kajian yang diteruskan Admin Balitbang kepada OPD Anda. Beri tanggapan dan rekomendasi sebelum Admin menutup usulan."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {memuat ? 'Memuat…' : `${daftar.length} usulan`}
          </span>
        }
      />

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Data usulan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat usulan diteruskan…
        </div>
      ) : daftar.length === 0 ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            Ikon={Inbox}
            judul="Belum ada usulan diteruskan"
            keterangan="Usulan yang ditujukan ke OPD Anda oleh Admin Balitbang akan tampil di sini. Usulan untuk OPD lain tidak ditampilkan."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            {daftar.length} usulan diteruskan kepada OPD Anda. Usulan untuk OPD
            lain tidak ditampilkan di halaman ini.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar}
            kunciBaris="id"
            tampilkanNomor
            pesanKosong="Belum ada usulan diteruskan."
            onKlikBaris={(baris) => navigate(`/opd/usulan-diteruskan/${baris.id}`)}
          />
        </>
      )}
    </>
  )
}
