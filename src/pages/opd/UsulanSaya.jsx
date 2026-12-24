import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  Lightbulb,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import Notifikasi from '../../components/ui/Notifikasi'
import PesanKosong from '../../components/ui/PesanKosong'
import StatusUsulanBadge from '../../components/ui/StatusUsulanBadge'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  batalkanUsulanOpd,
  daftarUsulanOpd,
} from '../../services/usulanService'
import { formatTanggal } from '../../utils/tanggal'

export default function UsulanSaya() {
  const navigate = useNavigate()
  const location = useLocation()
  const { pengguna } = useAuth()
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(
    () => location.state?.notifikasi ?? null,
  )
  const [targetBatal, setTargetBatal] = useState(null)
  const [membatalkan, setMembatalkan] = useState(false)
  const [galatBatal, setGalatBatal] = useState('')

  const { data, memuat, galat } = useMuatData(
    () => daftarUsulanOpd({ pengguna }),
    [pengguna?.peran, pengguna?.email, pengguna?.opd, versi],
  )

  const daftar = Array.isArray(data) ? data : []
  const adalahBaru = (baris) => baris.asal === 'opd' && baris.status === 'baru'

  const bukaAjukan = () => navigate('/opd/usulan-saya/ajukan')

  const tutupModal = () => {
    if (membatalkan) return
    setTargetBatal(null)
    setGalatBatal('')
  }

  const konfirmasiBatal = async () => {
    if (!targetBatal) return
    setMembatalkan(true)
    setGalatBatal('')
    try {
      const hasil = await batalkanUsulanOpd(targetBatal.id, { pengguna })
      setNotifikasi({
        jenis: 'sukses',
        teks: `Usulan ${hasil.kode} dibatalkan dan dihapus dari daftar.`,
      })
      setTargetBatal(null)
      setVersi((sebelumnya) => sebelumnya + 1)
    } catch (kesalahan) {
      setGalatBatal(kesalahan.message || 'Usulan gagal dibatalkan.')
    } finally {
      setMembatalkan(false)
    }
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
      kunci: 'status',
      label: 'Status',
      nilai: (baris) => baris.statusLabel,
      render: (baris) => <StatusUsulanBadge status={baris.status} />,
    },
    {
      kunci: 'tanggapan',
      label: 'Tanggapan',
      bisaUrut: false,
      render: (baris) => {
        if (baris.tanggapanAkhir?.teks) {
          return (
            <div className="max-w-60">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-700 dark:text-emerald-300">
                Tanggapan akhir
              </p>
              <p className="mt-0.5 text-xs leading-snug text-ink">
                {baris.tanggapanAkhir.teks}
              </p>
            </div>
          )
        }
        const terakhir = (baris.riwayat ?? [])
          .slice()
          .reverse()
          .find((entri) => entri.catatan)
        if (!terakhir) {
          return <span className="text-xs text-ink-muted">Belum ada</span>
        }
        return (
          <p className="max-w-56 text-xs leading-snug text-ink-muted">
            {terakhir.catatan}
          </p>
        )
      },
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (baris) =>
        adalahBaru(baris) ? (
          <div className="flex flex-wrap justify-end gap-1.5">
            <Button
              varian="halus"
              ukuran="kecil"
              Ikon={Pencil}
              onClick={() => navigate(`/opd/usulan-saya/${baris.id}/ubah`)}
              aria-label={`Ubah usulan ${baris.kode}`}
            >
              Ubah
            </Button>
            <Button
              varian="halus"
              ukuran="kecil"
              Ikon={Trash2}
              onClick={() => {
                setGalatBatal('')
                setTargetBatal(baris)
              }}
              aria-label={`Batalkan usulan ${baris.kode}`}
            >
              Batalkan
            </Button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] text-ink-muted">
            <CheckCircle2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            Hanya baca
          </span>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Usulan Saya"
        judul="Usulan kajian OPD saya"
        keterangan="Ajukan usulan kajian atas nama OPD Anda dan pantau status serta tanggapan Balitbang. Usulan yang masih berstatus Baru dapat diubah atau dibatalkan."
        aksi={
          <Button Ikon={Plus} onClick={bukaAjukan}>
            Ajukan Usulan
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Data usulan gagal dimuat. Coba muat ulang halaman.'}
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat usulan OPD…
        </div>
      ) : daftar.length === 0 ? (
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            Ikon={Lightbulb}
            judul="Belum ada usulan dari OPD Anda"
            keterangan="Tekan tombol Ajukan Usulan untuk mengirim usulan kajian baru. Usulan hanya terlihat oleh OPD Anda dan Admin Balitbang."
            aksi={
              <Button Ikon={Plus} onClick={bukaAjukan}>
                Ajukan Usulan
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
            {daftar.length} usulan dari OPD Anda. Usulan OPD lain tidak
            ditampilkan di halaman ini.
          </p>
          <TabelData
            kolom={kolom}
            data={daftar}
            kunciBaris="id"
            tampilkanNomor
            pesanKosong="Belum ada usulan dari OPD Anda."
          />
        </>
      )}

      <Modal
        terbuka={Boolean(targetBatal)}
        onTutup={tutupModal}
        judul="Batalkan usulan?"
        keterangan={`Usulan ${targetBatal?.kode ?? ''} akan dihapus dari daftar dan tidak lagi ditinjau Admin Balitbang. Tindakan ini tidak dapat diundur.`}
        aksi={
          <>
            <Button varian="kedua" onClick={tutupModal} disabled={membatalkan}>
              Kembali
            </Button>
            <Button onClick={konfirmasiBatal} disabled={membatalkan}>
              {membatalkan ? 'Membatalkan…' : 'Ya, batalkan'}
            </Button>
          </>
        }
      >
        {galatBatal && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
          >
            {galatBatal}
          </p>
        )}
      </Modal>
    </>
  )
}
