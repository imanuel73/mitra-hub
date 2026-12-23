import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Lightbulb, Paperclip } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Paginasi from '../../components/ui/Paginasi'
import PesanKosong from '../../components/ui/PesanKosong'
import PilihFilter from '../../components/ui/PilihFilter'
import StatusUsulanBadge from '../../components/ui/StatusUsulanBadge'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { daftarUsulan, opsiUsulan } from '../../services/usulanService'
import { formatTanggal } from '../../utils/tanggal'

const PER_HALAMAN = 8
const KELAS_TANGGAL =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

export default function UsulanMasuk() {
  const navigate = useNavigate()
  const { pengguna } = useAuth()
  const dasar = pengguna?.peran === 'super_admin' ? '/admin/usulan' : '/balitbang/usulan'

  const [cari, setCari] = useState('')
  const [cariAktif, setCariAktif] = useState('')
  const [status, setStatus] = useState('')
  const [asal, setAsal] = useState('')
  const [instansi, setInstansi] = useState('')
  const [dari, setDari] = useState('')
  const [sampai, setSampai] = useState('')
  const [halaman, setHalaman] = useState(1)

  useEffect(() => {
    const jeda = setTimeout(() => {
      setCariAktif(cari)
      setHalaman(1)
    }, 300)
    return () => clearTimeout(jeda)
  }, [cari])

  const { data, memuat, galat } = useMuatData(async () => {
    const [daftar, opsi] = await Promise.all([
      daftarUsulan({
        pengguna,
        cari: cariAktif,
        status,
        asal,
        instansi,
        dari,
        sampai,
        halaman,
        perHalaman: PER_HALAMAN,
      }),
      opsiUsulan({ pengguna }),
    ])
    return { daftar, opsi }
  }, [
    pengguna?.peran,
    pengguna?.email,
    pengguna?.nama,
    cariAktif,
    status,
    asal,
    instansi,
    dari,
    sampai,
    halaman,
  ])

  const daftar = data?.daftar
  const opsi = data?.opsi
  const adaFilter = Boolean(cariAktif || status || asal || instansi || dari || sampai)

  const hapusFilter = () => {
    setCari('')
    setCariAktif('')
    setStatus('')
    setAsal('')
    setInstansi('')
    setDari('')
    setSampai('')
    setHalaman(1)
  }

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
        <span className="block max-w-40 text-xs leading-snug">{baris.instansi || '—'}</span>
      ),
    },
    {
      kunci: 'asalLabel',
      label: 'Asal',
      nilai: (baris) => baris.asalLabel,
      render: (baris) => (
        <span
          className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] ${
            baris.asal === 'opd'
              ? 'bg-violet-500/10 text-violet-700 dark:text-violet-300'
              : 'bg-slate-500/10 text-slate-700 dark:text-slate-300'
          }`}
        >
          {baris.asalLabel}
        </span>
      ),
    },
    {
      kunci: 'tanggalKirim',
      label: 'Tanggal',
      nilai: (baris) => new Date(baris.tanggalKirim).getTime() || 0,
      render: (baris) => (
        <span className="whitespace-nowrap text-xs">
          {formatTanggal(baris.tanggalKirim)}
        </span>
      ),
    },
    {
      kunci: 'surat',
      label: 'Surat',
      bisaUrut: false,
      nilai: (baris) => (baris.surat ? 1 : 0),
      render: (baris) =>
        baris.surat ? (
          <span
            aria-label={`Ada surat pimpinan: ${baris.surat.nama}`}
            title={`Ada surat pimpinan: ${baris.surat.nama}`}
            className="inline-grid size-7 place-items-center rounded-lg bg-accent/10 text-accent"
          >
            <Paperclip className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          </span>
        ) : (
          <span className="text-xs text-ink-muted" aria-label="Tidak ada surat pimpinan">
            —
          </span>
        ),
    },
    {
      kunci: 'status',
      label: 'Status',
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
          onClick={() => navigate(`${dasar}/${baris.id}`)}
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
        label="Usulan Masuk"
        judul="Usulan kajian dari masyarakat dan Operator OPD"
        keterangan="Tinjau usulan kajian yang dikirim tamu tanpa login maupun Operator OPD. Data kontak dan surat pimpinan hanya terlihat oleh Admin Balitbang dan Super Admin."
        aksi={
          <span className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted">
            {daftar ? `${daftar.total} usulan` : 'Memuat…'}
          </span>
        }
      />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(18rem,2fr)_repeat(5,minmax(0,1fr))] xl:items-end">
        <div>
          <label htmlFor="cari-usulan-masuk" className="sr-only">
            Cari usulan masuk
          </label>
          <KotakPencarian
            id="cari-usulan-masuk"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari kode, isi usulan, pengusul, atau instansi…"
          />
        </div>
        <PilihFilter
          label="Status"
          nilai={status}
          onUbah={(nilaiBaru) => {
            setStatus(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.status ?? []}
          semua="Semua status"
        />
        <PilihFilter
          label="Asal"
          nilai={asal}
          onUbah={(nilaiBaru) => {
            setAsal(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.asal ?? []}
          semua="Semua asal"
        />
        <PilihFilter
          label="Instansi"
          nilai={instansi}
          onUbah={(nilaiBaru) => {
            setInstansi(nilaiBaru)
            setHalaman(1)
          }}
          opsi={opsi?.instansi ?? []}
          semua="Semua instansi"
        />
        <div>
          <label
            htmlFor="usulan-dari-tanggal"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Dari tanggal
          </label>
          <input
            id="usulan-dari-tanggal"
            type="date"
            value={dari}
            onChange={(event) => {
              setDari(event.target.value)
              setHalaman(1)
            }}
            className={KELAS_TANGGAL}
          />
        </div>
        <div>
          <label
            htmlFor="usulan-sampai-tanggal"
            className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
          >
            Sampai tanggal
          </label>
          <input
            id="usulan-sampai-tanggal"
            type="date"
            value={sampai}
            onChange={(event) => {
              setSampai(event.target.value)
              setHalaman(1)
            }}
            className={KELAS_TANGGAL}
          />
        </div>
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Data usulan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat usulan masuk…
        </div>
      ) : daftar?.total === 0 && adaFilter ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Tidak ada usulan yang cocok"
            keterangan="Ubah kata kunci, tanggal, atau hapus filter untuk melihat usulan lain."
            aksi={
              <Button varian="kedua" onClick={hapusFilter}>
                Hapus filter
              </Button>
            }
          />
        </div>
      ) : daftar?.total === 0 ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            Ikon={Lightbulb}
            judul="Belum ada usulan masuk"
            keterangan="Usulan yang dikirim tamu melalui halaman /usulan atau Operator OPD akan tampil di sini."
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            Menampilkan {daftar?.data.length} dari {daftar?.total} usulan. Klik
            baris untuk membuka detail dan memberi tanggapan.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar?.data ?? []}
            kunciBaris="id"
            tampilkanNomor
            mulaiNomor={(daftar.halaman - 1) * PER_HALAMAN}
            pesanKosong="Tidak ada usulan yang cocok dengan pencarian atau filter."
            onKlikBaris={(baris) => navigate(`${dasar}/${baris.id}`)}
          />
          <Paginasi
            halaman={daftar?.halaman ?? 1}
            totalHalaman={daftar?.totalHalaman ?? 1}
            onGanti={setHalaman}
          />
        </>
      )}
    </>
  )
}
