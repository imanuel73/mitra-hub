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
  aturAktifJenisDokumen,
  daftarJenisDokumen,
  hapusJenisDokumen,
  tambahJenisDokumen,
  ubahJenisDokumen,
} from '../../services/masterDataService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function buatAktor(pengguna) {
  return { aktor: pengguna?.nama, peran: pengguna?.peran, email: pengguna?.email }
}

function FormJenis({ mode, awal, onSimpan, onBatal }) {
  const [nama, setNama] = useState(awal?.nama ?? '')
  const [keterangan, setKeterangan] = useState(awal?.keterangan ?? '')
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    if (!nama.trim()) {
      setGalat('Nama jenis dokumen wajib diisi.')
      return
    }
    setProses(true)
    setGalat('')
    try {
      await onSimpan({ nama, keterangan })
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <div>
        <label htmlFor="jenis-nama" className="mb-1.5 block text-sm font-semibold text-ink">
          Nama jenis dokumen <span className="text-accent">*</span>
        </label>
        <input
          id="jenis-nama"
          type="text"
          value={nama}
          onChange={(event) => {
            setNama(event.target.value)
            setGalat('')
          }}
          placeholder="Contoh: Kajian Teknis"
          className={KELAS_INPUT}
        />
      </div>
      <div>
        <label htmlFor="jenis-keterangan" className="mb-1.5 block text-sm font-semibold text-ink">
          Keterangan
        </label>
        <textarea
          id="jenis-keterangan"
          rows={3}
          value={keterangan}
          onChange={(event) => setKeterangan(event.target.value)}
          placeholder="Penjelasan singkat jenis dokumen (opsional)"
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
          {proses ? 'Menyimpan…' : mode === 'tambah' ? 'Tambah Jenis' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

export default function JenisDokumen() {
  const { pengguna } = useAuth()
  const aktor = buatAktor(pengguna)

  const [cari, setCari] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [modal, setModal] = useState(null)
  const [konfirmasi, setKonfirmasi] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const { data, memuat, galat } = useMuatData(() => daftarJenisDokumen(), [versi])

  const kueri = cari.trim().toLowerCase()
  const daftar = (data ?? []).filter((jenis) => {
    if (statusFilter === 'aktif' && !jenis.aktif) return false
    if (statusFilter === 'nonaktif' && jenis.aktif) return false
    if (!kueri) return true
    return [jenis.nama, jenis.kunci, jenis.keterangan]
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
      await tambahJenisDokumen(nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Jenis dokumen "${nilai.nama.trim()}" ditambahkan.` })
    } else {
      await ubahJenisDokumen(modal.jenis.kunci, nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Jenis dokumen "${nilai.nama.trim()}" diperbarui.` })
    }
    setModal(null)
    setVersi((nilai) => nilai + 1)
  }

  const kolom = [
    {
      kunci: 'nama',
      label: 'Jenis dokumen',
      render: (jenis) => (
        <div className="min-w-36">
          <p className="font-semibold text-ink">{jenis.nama}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{jenis.kunci}</p>
          {jenis.jumlahDokumen > 0 && (
            <p className="mt-1 text-[11px] text-ink-muted">
              Dipakai {jenis.jumlahDokumen} dokumen
            </p>
          )}
        </div>
      ),
    },
    {
      kunci: 'keterangan',
      label: 'Keterangan',
      render: (jenis) => (
        <p className="max-w-sm text-xs leading-relaxed text-ink-muted">
          {jenis.keterangan || '—'}
        </p>
      ),
    },
    {
      kunci: 'aktif',
      label: 'Status',
      nilai: (jenis) => (jenis.aktif ? 1 : 0),
      render: (jenis) => <StatusAktifBadge aktif={jenis.aktif} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (jenis) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button
            varian="halus"
            ukuran="kecil"
            onClick={() => setModal({ mode: 'ubah', jenis })}
          >
            Ubah
          </Button>
          {jenis.aktif ? (
            <Button
              varian="halus"
              ukuran="kecil"
              onClick={() =>
                setKonfirmasi({
                  judul: 'Nonaktifkan jenis dokumen?',
                  keterangan: `Jenis "${jenis.nama}" tidak akan muncul di pilihan form baru. Dokumen lama tetap menampilkannya.`,
                  labelKonfirmasi: 'Nonaktifkan',
                  aksi: () => aturAktifJenisDokumen(jenis.kunci, false, aktor),
                  pesanSukses: `Jenis dokumen "${jenis.nama}" dinonaktifkan.`,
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
                  () => aturAktifJenisDokumen(jenis.kunci, true, aktor),
                  `Jenis dokumen "${jenis.nama}" diaktifkan.`,
                )
              }
            >
              Aktifkan
            </Button>
          )}
          <Button
            varian="halus"
            ukuran="kecil"
            title={
              jenis.jumlahDokumen > 0
                ? 'Sudah dipakai dokumen; nonaktifkan saja'
                : 'Hapus permanen'
            }
            onClick={() =>
              setKonfirmasi({
                judul: 'Hapus permanen jenis dokumen?',
                keterangan: `Jenis "${jenis.nama}" akan dihapus permanen. Penghapusan dilarang bila jenis sudah dipakai dokumen.`,
                labelKonfirmasi: 'Hapus Permanen',
                aksi: () => hapusJenisDokumen(jenis.kunci, aktor),
                pesanSukses: `Jenis dokumen "${jenis.nama}" dihapus.`,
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
        label="Jenis Dokumen"
        judul="Kelola jenis dokumen kajian"
        keterangan="Jenis yang nonaktif tidak muncul di pilihan form baru, tetapi dokumen lama tetap menampilkannya."
        aksi={
          <Button Ikon={Plus} onClick={() => setModal({ mode: 'tambah' })}>
            Tambah Jenis
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="cari-jenis" className="sr-only">
            Cari jenis dokumen
          </label>
          <KotakPencarian
            id="cari-jenis"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari jenis dokumen…"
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
          Data jenis dokumen gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat data jenis dokumen…
        </div>
      ) : (
        <TabelData
          kolom={kolom}
          data={daftar}
          kunciBaris="kunci"
          pesanKosong="Tidak ada jenis dokumen yang sesuai."
        />
      )}

      <Modal
        terbuka={Boolean(modal)}
        onTutup={() => setModal(null)}
        judul={modal?.mode === 'tambah' ? 'Tambah jenis dokumen' : 'Ubah jenis dokumen'}
      >
        {modal && (
          <FormJenis
            mode={modal.mode}
            awal={modal.jenis}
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
