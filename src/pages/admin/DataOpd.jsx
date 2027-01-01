import { useState } from 'react'
import { Plus } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import ConfirmModal from '../../components/ui/ConfirmModal'
import KotakPencarian from '../../components/ui/KotakPencarian'
import Modal from '../../components/ui/Modal'
import Notifikasi from '../../components/ui/Notifikasi'
import PilihFilter from '../../components/ui/PilihFilter'
import StatusAktifBadge from '../../components/ui/StatusAktifBadge'
import TabelData from '../../components/ui/TabelData'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  aturAktifOpd,
  daftarOpd,
  tambahOpd,
  ubahOpd,
} from '../../services/masterDataService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function buatAktor(pengguna) {
  return { aktor: pengguna?.nama, peran: pengguna?.peran, email: pengguna?.email }
}

function FormOpd({ mode, awal, onSimpan, onBatal }) {
  const [nilai, setNilai] = useState({
    nama: awal?.nama ?? '',
    kode: awal?.kode ?? '',
    deskripsi: awal?.deskripsi ?? '',
    penanggungJawab: awal?.penanggungJawab ?? '',
    email: awal?.email ?? '',
  })
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const ubah = (kunci) => (event) => {
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: event.target.value }))
    setGalat('')
  }

  const kirim = async (event) => {
    event.preventDefault()
    if (!nilai.nama.trim()) return setGalat('Nama OPD wajib diisi.')
    if (!nilai.kode.trim()) return setGalat('Kode OPD wajib diisi.')
    if (!nilai.penanggungJawab.trim()) {
      return setGalat('Kontak penanggung jawab wajib diisi.')
    }
    if (!nilai.email.trim()) return setGalat('Email OPD wajib diisi.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai.email.trim())) {
      return setGalat('Format email OPD tidak valid.')
    }

    setProses(true)
    setGalat('')
    try {
      await onSimpan(nilai)
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="opd-nama" className="mb-1.5 block text-sm font-semibold text-ink">
            Nama OPD <span className="text-accent">*</span>
          </label>
          <input
            id="opd-nama"
            type="text"
            value={nilai.nama}
            onChange={ubah('nama')}
            placeholder="Contoh: Dinas Pendidikan Kota"
            className={KELAS_INPUT}
          />
        </div>
        <div>
          <label htmlFor="opd-kode" className="mb-1.5 block text-sm font-semibold text-ink">
            Kode OPD <span className="text-accent">*</span>
          </label>
          <input
            id="opd-kode"
            type="text"
            value={nilai.kode}
            onChange={ubah('kode')}
            placeholder="Contoh: DIK"
            className={`${KELAS_INPUT} uppercase`}
          />
          <p className="mt-1.5 text-xs text-ink-muted">Kode harus unik.</p>
        </div>
        <div>
          <label htmlFor="opd-penanggung-jawab" className="mb-1.5 block text-sm font-semibold text-ink">
            Kontak penanggung jawab <span className="text-accent">*</span>
          </label>
          <input
            id="opd-penanggung-jawab"
            type="text"
            value={nilai.penanggungJawab}
            onChange={ubah('penanggungJawab')}
            placeholder="Nama penanggung jawab"
            className={KELAS_INPUT}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="opd-email" className="mb-1.5 block text-sm font-semibold text-ink">
            Email OPD <span className="text-accent">*</span>
          </label>
          <input
            id="opd-email"
            type="email"
            value={nilai.email}
            onChange={ubah('email')}
            placeholder="nama@mitrahub.go.id"
            className={KELAS_INPUT}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="opd-deskripsi" className="mb-1.5 block text-sm font-semibold text-ink">
            Deskripsi
          </label>
          <textarea
            id="opd-deskripsi"
            rows={3}
            value={nilai.deskripsi}
            onChange={ubah('deskripsi')}
            placeholder="Tugas dan lingkup OPD (opsional)"
            className={KELAS_INPUT}
          />
        </div>
      </div>
      {galat && (
        <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
          {galat}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button varian="kedua" onClick={onBatal} disabled={proses}>
          Batal
        </Button>
        <Button type="submit" disabled={proses}>
          {proses ? 'Menyimpan…' : mode === 'tambah' ? 'Tambah OPD' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

export default function DataOpd() {
  const { pengguna } = useAuth()
  const aktor = buatAktor(pengguna)

  const [cari, setCari] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [modal, setModal] = useState(null)
  const [konfirmasi, setKonfirmasi] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const { data, memuat, galat } = useMuatData(() => daftarOpd(), [versi])

  const kueri = cari.trim().toLowerCase()
  const daftar = (data ?? []).filter((opd) => {
    if (statusFilter === 'aktif' && !opd.aktif) return false
    if (statusFilter === 'nonaktif' && opd.aktif) return false
    if (!kueri) return true
    return [opd.nama, opd.kode, opd.penanggungJawab, opd.email, opd.deskripsi]
      .join(' ')
      .toLowerCase()
      .includes(kueri)
  })

  const jalankanLangsung = async (aksi, pesanSukses) => {
    setSedangProses(true)
    try {
      await aksi()
      setNotifikasi({ jenis: 'sukses', teks: pesanSukses })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangProses(false)
    }
  }

  const jalankanKonfirmasi = async () => {
    if (!konfirmasi) return
    setSedangProses(true)
    try {
      await konfirmasi.aksi()
      setNotifikasi({ jenis: 'sukses', teks: konfirmasi.pesanSukses })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangProses(false)
      setKonfirmasi(null)
    }
  }

  const simpan = async (nilai) => {
    if (modal.mode === 'tambah') {
      await tambahOpd(nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `OPD "${nilai.nama.trim()}" ditambahkan.` })
    } else {
      await ubahOpd(modal.opd.kunci, nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `OPD "${nilai.nama.trim()}" diperbarui.` })
    }
    setModal(null)
    setVersi((nilai) => nilai + 1)
  }

  const kolom = [
    {
      kunci: 'nama',
      label: 'Nama OPD',
      render: (opd) => (
        <div className="min-w-44">
          <p className="font-semibold text-ink">{opd.nama}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{opd.kunci}</p>
          {opd.deskripsi && (
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-ink-muted">
              {opd.deskripsi}
            </p>
          )}
        </div>
      ),
    },
    {
      kunci: 'kode',
      label: 'Kode',
      render: (opd) => <span className="font-semibold text-ink">{opd.kode}</span>,
    },
    {
      kunci: 'penanggungJawab',
      label: 'Penanggung jawab',
      render: (opd) => (
        <div className="min-w-40">
          <p className="text-xs font-semibold text-ink">{opd.penanggungJawab || '—'}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{opd.email || '—'}</p>
        </div>
      ),
    },
    {
      kunci: 'aktif',
      label: 'Status',
      nilai: (opd) => (opd.aktif ? 1 : 0),
      render: (opd) => <StatusAktifBadge aktif={opd.aktif} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (opd) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button
            varian="halus"
            ukuran="kecil"
            onClick={() => setModal({ mode: 'ubah', opd })}
          >
            Ubah
          </Button>
          {opd.aktif ? (
            <Button
              varian="halus"
              ukuran="kecil"
              onClick={() =>
                setKonfirmasi({
                  judul: 'Nonaktifkan OPD?',
                  keterangan: `OPD "${opd.nama}" tidak akan muncul di pilihan OPD untuk pengguna dan form baru. Dokumen lama tetap tersimpan.`,
                  labelKonfirmasi: 'Nonaktifkan',
                  aksi: () => aturAktifOpd(opd.kunci, false, aktor),
                  pesanSukses: `OPD "${opd.nama}" dinonaktifkan.`,
                })
              }
            >
              Nonaktifkan
            </Button>
          ) : (
            <Button
              varian="halus"
              ukuran="kecil"
              onClick={() =>
                jalankanLangsung(
                  () => aturAktifOpd(opd.kunci, true, aktor),
                  `OPD "${opd.nama}" diaktifkan.`,
                )
              }
            >
              Aktifkan
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Data OPD"
        judul="Kelola data organisasi perangkat daerah"
        keterangan="Kode OPD harus unik. OPD yang nonaktif tidak muncul di pilihan OPD untuk pengguna dan form baru."
        aksi={
          <Button Ikon={Plus} onClick={() => setModal({ mode: 'tambah' })}>
            Tambah OPD
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="cari-opd" className="sr-only">
            Cari OPD
          </label>
          <KotakPencarian
            id="cari-opd"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari nama, kode, atau email OPD…"
          />
        </div>
        <PilihFilter
          label="Status"
          nilai={statusFilter}
          onUbah={setStatusFilter}
          opsi={[
            { nilai: 'aktif', label: 'Aktif' },
            { nilai: 'nonaktif', label: 'Nonaktif' },
          ]}
          semua="Semua status"
        />
      </div>

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Data OPD gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat data OPD…
        </div>
      ) : (
        <TabelData
          kolom={kolom}
          data={daftar}
          kunciBaris="kunci"
          pesanKosong="Tidak ada OPD yang sesuai."
        />
      )}

      <Modal
        terbuka={Boolean(modal)}
        onTutup={() => setModal(null)}
        judul={modal?.mode === 'tambah' ? 'Tambah OPD' : 'Ubah data OPD'}
        lebar="max-w-2xl"
      >
        {modal && (
          <FormOpd
            mode={modal.mode}
            awal={modal.opd}
            onSimpan={simpan}
            onBatal={() => setModal(null)}
          />
        )}
      </Modal>

      <ConfirmModal
        terbuka={Boolean(konfirmasi)}
        onTutup={() => setKonfirmasi(null)}
        judul={konfirmasi?.judul}
        keterangan={konfirmasi?.keterangan}
        labelKonfirmasi={konfirmasi?.labelKonfirmasi}
        onKonfirmasi={jalankanKonfirmasi}
        sedangProses={sedangProses}
      />
    </>
  )
}
