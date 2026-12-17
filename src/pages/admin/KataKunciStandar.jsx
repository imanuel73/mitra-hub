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
  aturAktifKataKunci,
  daftarKataKunci,
  hapusKataKunci,
  tambahKataKunci,
  ubahKataKunci,
} from '../../services/masterDataService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function buatAktor(pengguna) {
  return { aktor: pengguna?.nama, peran: pengguna?.peran, email: pengguna?.email }
}

function FormKataKunci({ mode, awal, onSimpan, onBatal }) {
  const [kata, setKata] = useState(awal?.kata ?? '')
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    if (!kata.trim()) {
      setGalat('Kata kunci wajib diisi.')
      return
    }
    setProses(true)
    setGalat('')
    try {
      await onSimpan({ kata })
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <div>
        <label htmlFor="kata-kunci-nilai" className="mb-1.5 block text-sm font-semibold text-ink">
          Kata kunci standar <span className="text-accent">*</span>
        </label>
        <input
          id="kata-kunci-nilai"
          type="text"
          value={kata}
          onChange={(event) => {
            setKata(event.target.value)
            setGalat('')
          }}
          placeholder="Contoh: UMKM"
          className={KELAS_INPUT}
        />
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
          {proses ? 'Menyimpan…' : mode === 'tambah' ? 'Tambah Kata Kunci' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

export default function KataKunciStandar() {
  const { pengguna } = useAuth()
  const aktor = buatAktor(pengguna)

  const [cari, setCari] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [modal, setModal] = useState(null)
  const [konfirmasi, setKonfirmasi] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const { data, memuat, galat } = useMuatData(() => daftarKataKunci(), [versi])

  const kueri = cari.trim().toLowerCase()
  const daftar = (data ?? []).filter((item) => {
    if (statusFilter === 'aktif' && !item.aktif) return false
    if (statusFilter === 'nonaktif' && item.aktif) return false
    if (!kueri) return true
    return item.kata.toLowerCase().includes(kueri)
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
      await tambahKataKunci(nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Kata kunci "${nilai.kata.trim()}" ditambahkan.` })
    } else {
      await ubahKataKunci(modal.item.id, nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Kata kunci "${nilai.kata.trim()}" diperbarui.` })
    }
    setModal(null)
    setVersi((nilai) => nilai + 1)
  }

  const kolom = [
    {
      kunci: 'kata',
      label: 'Kata kunci',
      render: (item) => <p className="font-semibold text-ink">{item.kata}</p>,
    },
    {
      kunci: 'aktif',
      label: 'Status',
      nilai: (item) => (item.aktif ? 1 : 0),
      render: (item) => <StatusAktifBadge aktif={item.aktif} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (item) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button
            varian="halus"
            ukuran="kecil"
            onClick={() => setModal({ mode: 'ubah', item })}
          >
            Ubah
          </Button>
          {item.aktif ? (
            <Button
              varian="halus"
              ukuran="kecil"
              onClick={() =>
                setKonfirmasi({
                  judul: 'Nonaktifkan kata kunci?',
                  keterangan: `Kata kunci "${item.kata}" tidak akan muncul di pilihan kata kunci standar.`,
                  labelKonfirmasi: 'Nonaktifkan',
                  aksi: () => aturAktifKataKunci(item.id, false, aktor),
                  pesanSukses: `Kata kunci "${item.kata}" dinonaktifkan.`,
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
                  () => aturAktifKataKunci(item.id, true, aktor),
                  `Kata kunci "${item.kata}" diaktifkan.`,
                )
              }
            >
              Aktifkan
            </Button>
          )}
          <Button
            varian="halus"
            ukuran="kecil"
            onClick={() =>
              setKonfirmasi({
                judul: 'Hapus kata kunci?',
                keterangan: `Kata kunci "${item.kata}" akan dihapus dari daftar standar. Dokumen lama tidak berubah.`,
                labelKonfirmasi: 'Hapus',
                aksi: () => hapusKataKunci(item.id, aktor),
                pesanSukses: `Kata kunci "${item.kata}" dihapus.`,
              })
            }
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Kata Kunci Standar"
        judul="Kelola daftar kata kunci standar"
        keterangan="Kata kunci standar membantu penyeragaman istilah pada metadata kajian."
        aksi={
          <Button Ikon={Plus} onClick={() => setModal({ mode: 'tambah' })}>
            Tambah Kata Kunci
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="cari-kata-kunci" className="sr-only">
            Cari kata kunci standar
          </label>
          <KotakPencarian
            id="cari-kata-kunci"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari kata kunci…"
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
          Data kata kunci gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat data kata kunci…
        </div>
      ) : (
        <TabelData
          kolom={kolom}
          data={daftar}
          kunciBaris="id"
          pesanKosong="Tidak ada kata kunci yang sesuai."
        />
      )}

      <Modal
        terbuka={Boolean(modal)}
        onTutup={() => setModal(null)}
        judul={modal?.mode === 'tambah' ? 'Tambah kata kunci standar' : 'Ubah kata kunci standar'}
      >
        {modal && (
          <FormKataKunci
            mode={modal.mode}
            awal={modal.item}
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
