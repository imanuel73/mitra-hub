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
  aturAktifSektor,
  aturAktifSubkategori,
  daftarSektor,
  hapusSektor,
  hapusSubkategori,
  tambahSektor,
  tambahSubkategori,
  ubahSektor,
  ubahSubkategori,
} from '../../services/masterDataService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function buatAktor(pengguna) {
  return { aktor: pengguna?.nama, peran: pengguna?.peran, email: pengguna?.email }
}

function FormSektor({ mode, awal, onSimpan, onBatal }) {
  const [nama, setNama] = useState(awal?.nama ?? '')
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    if (!nama.trim()) {
      setGalat('Nama sektor wajib diisi.')
      return
    }
    setProses(true)
    setGalat('')
    try {
      await onSimpan({ nama })
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <div>
        <label htmlFor="sektor-nama" className="mb-1.5 block text-sm font-semibold text-ink">
          Nama sektor <span className="text-accent">*</span>
        </label>
        <input
          id="sektor-nama"
          type="text"
          value={nama}
          onChange={(event) => {
            setNama(event.target.value)
            setGalat('')
          }}
          placeholder="Contoh: Pariwisata"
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
          {proses ? 'Menyimpan…' : mode === 'tambah' ? 'Tambah Sektor' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

function FormSubkategori({ mode, namaSektor, awal, onSimpan, onBatal }) {
  const [nama, setNama] = useState(awal?.nama ?? '')
  const [galat, setGalat] = useState('')
  const [proses, setProses] = useState(false)

  const kirim = async (event) => {
    event.preventDefault()
    if (!nama.trim()) {
      setGalat('Nama subkategori wajib diisi.')
      return
    }
    setProses(true)
    setGalat('')
    try {
      await onSimpan({ nama })
    } catch (kesalahan) {
      setGalat(kesalahan.message)
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} className="space-y-4">
      <p className="rounded-xl border border-line bg-surface-muted/40 px-3 py-2 text-xs text-ink-muted">
        Sektor induk: <strong className="font-semibold text-ink">{namaSektor}</strong>
      </p>
      <div>
        <label htmlFor="subkategori-nama" className="mb-1.5 block text-sm font-semibold text-ink">
          Nama subkategori <span className="text-accent">*</span>
        </label>
        <input
          id="subkategori-nama"
          type="text"
          value={nama}
          onChange={(event) => {
            setNama(event.target.value)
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
          {proses ? 'Menyimpan…' : 'Simpan'}
        </Button>
      </div>
    </form>
  )
}

export default function KategoriSektor() {
  const { pengguna } = useAuth()
  const aktor = buatAktor(pengguna)

  const [cari, setCari] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [modalSektor, setModalSektor] = useState(null)
  const [modalSub, setModalSub] = useState(null)
  const [konfirmasi, setKonfirmasi] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const { data, memuat, galat } = useMuatData(() => daftarSektor(), [versi])

  const kueri = cari.trim().toLowerCase()
  const daftar = (data ?? []).filter((sektor) => {
    if (statusFilter === 'aktif' && !sektor.aktif) return false
    if (statusFilter === 'nonaktif' && sektor.aktif) return false
    if (!kueri) return true
    return [sektor.nama, sektor.kunci, ...sektor.subkategori.map((sub) => sub.nama)]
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

  const simpanSektor = async (nilai) => {
    if (modalSektor.mode === 'tambah') {
      await tambahSektor(nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Sektor "${nilai.nama.trim()}" ditambahkan.` })
    } else {
      await ubahSektor(modalSektor.sektor.kunci, nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Sektor "${nilai.nama.trim()}" diperbarui.` })
    }
    setModalSektor(null)
    setVersi((nilai) => nilai + 1)
  }

  const simpanSub = async (nilai) => {
    if (modalSub.mode === 'tambah') {
      await tambahSubkategori(modalSub.sektorKunci, nilai, aktor)
      setNotifikasi({
        jenis: 'sukses',
        teks: `Subkategori "${nilai.nama.trim()}" ditambahkan pada ${modalSub.sektorNama}.`,
      })
    } else {
      await ubahSubkategori(modalSub.sektorKunci, modalSub.sub.kunci, nilai, aktor)
      setNotifikasi({ jenis: 'sukses', teks: `Subkategori "${nilai.nama.trim()}" diperbarui.` })
    }
    setModalSub(null)
    setVersi((nilai) => nilai + 1)
  }

  const kolom = [
    {
      kunci: 'nama',
      label: 'Sektor',
      render: (sektor) => (
        <div className="min-w-36">
          <p className="font-semibold text-ink">{sektor.nama}</p>
          <p className="mt-0.5 text-xs text-ink-muted">{sektor.kunci}</p>
          {sektor.jumlahDokumen > 0 && (
            <p className="mt-1 text-[11px] text-ink-muted">
              Dipakai {sektor.jumlahDokumen} dokumen
            </p>
          )}
        </div>
      ),
    },
    {
      kunci: 'subkategori',
      label: 'Subkategori',
      bisaUrut: false,
      render: (sektor) => (
        <div className="min-w-64">
          {sektor.subkategori.length === 0 ? (
            <p className="text-xs text-ink-muted">Belum ada subkategori.</p>
          ) : (
            <ul className="space-y-2">
              {sektor.subkategori.map((sub) => (
                <li
                  key={sub.kunci}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-line px-2.5 py-2"
                >
                  <span
                    className={`text-xs font-semibold ${
                      sub.aktif ? 'text-ink' : 'text-ink-muted line-through'
                    }`}
                  >
                    {sub.nama}
                  </span>
                  <StatusAktifBadge aktif={sub.aktif} />
                  {sub.jumlahDokumen > 0 && (
                    <span className="text-[11px] text-ink-muted">
                      {sub.jumlahDokumen} dokumen
                    </span>
                  )}
                  <span className="ml-auto flex flex-wrap gap-1">
                    <Button
                      varian="halus"
                      ukuran="kecil"
                      onClick={() =>
                        setModalSub({
                          mode: 'ubah',
                          sektorKunci: sektor.kunci,
                          sektorNama: sektor.nama,
                          sub,
                        })
                      }
                    >
                      Ubah
                    </Button>
                    {sub.aktif ? (
                      <Button
                        varian="halus"
                        ukuran="kecil"
                        onClick={() =>
                          setKonfirmasi({
                            judul: 'Nonaktifkan subkategori?',
                            keterangan: `Subkategori "${sub.nama}" tidak akan muncul di pilihan form baru. Dokumen lama tetap menampilkannya.`,
                            labelKonfirmasi: 'Nonaktifkan',
                            aksi: () =>
                              aturAktifSubkategori(sektor.kunci, sub.kunci, false, aktor),
                            pesanSukses: `Subkategori "${sub.nama}" dinonaktifkan.`,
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
                            () => aturAktifSubkategori(sektor.kunci, sub.kunci, true, aktor),
                            `Subkategori "${sub.nama}" diaktifkan.`,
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
                          judul: 'Hapus permanen subkategori?',
                          keterangan: `Subkategori "${sub.nama}" akan dihapus permanen. Hapus dilarang bila subkategori sudah dipakai dokumen.`,
                          labelKonfirmasi: 'Hapus Permanen',
                          aksi: () => hapusSubkategori(sektor.kunci, sub.kunci, aktor),
                          pesanSukses: `Subkategori "${sub.nama}" dihapus.`,
                        })
                      }
                    >
                      Hapus
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <Button
            varian="kedua"
            ukuran="kecil"
            Ikon={Plus}
            className="mt-2"
            onClick={() =>
              setModalSub({
                mode: 'tambah',
                sektorKunci: sektor.kunci,
                sektorNama: sektor.nama,
              })
            }
          >
            Tambah Subkategori
          </Button>
        </div>
      ),
    },
    {
      kunci: 'aktif',
      label: 'Status',
      nilai: (sektor) => (sektor.aktif ? 1 : 0),
      render: (sektor) => <StatusAktifBadge aktif={sektor.aktif} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: (sektor) => (
        <div className="flex flex-wrap justify-end gap-1">
          <Button
            varian="halus"
            ukuran="kecil"
            onClick={() => setModalSektor({ mode: 'ubah', sektor })}
          >
            Ubah
          </Button>
          {sektor.aktif ? (
            <Button
              varian="halus"
              ukuran="kecil"
              onClick={() =>
                setKonfirmasi({
                  judul: 'Nonaktifkan sektor?',
                  keterangan: `Sektor "${sektor.nama}" tidak akan muncul di pilihan form baru. Dokumen lama tetap menampilkannya.`,
                  labelKonfirmasi: 'Nonaktifkan',
                  aksi: () => aturAktifSektor(sektor.kunci, false, aktor),
                  pesanSukses: `Sektor "${sektor.nama}" dinonaktifkan.`,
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
                  () => aturAktifSektor(sektor.kunci, true, aktor),
                  `Sektor "${sektor.nama}" diaktifkan.`,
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
              sektor.jumlahDokumen > 0
                ? 'Sudah dipakai dokumen; nonaktifkan saja'
                : 'Hapus permanen'
            }
            onClick={() =>
              setKonfirmasi({
                judul: 'Hapus permanen sektor?',
                keterangan: `Sektor "${sektor.nama}" akan dihapus permanen. Penghapusan dilarang bila sektor sudah dipakai dokumen.`,
                labelKonfirmasi: 'Hapus Permanen',
                aksi: () => hapusSektor(sektor.kunci, aktor),
                pesanSukses: `Sektor "${sektor.nama}" dihapus.`,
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
        label="Kategori dan Sektor"
        judul="Kelola sektor dan subkategori kajian"
        keterangan="Sektor yang nonaktif tidak muncul di pilihan form baru, tetapi dokumen lama tetap menampilkannya. Hapus permanen dilarang bila sektor sudah dipakai dokumen."
        aksi={
          <Button Ikon={Plus} onClick={() => setModalSektor({ mode: 'tambah' })}>
            Tambah Sektor
          </Button>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="cari-sektor" className="sr-only">
            Cari sektor atau subkategori
          </label>
          <KotakPencarian
            id="cari-sektor"
            nilai={cari}
            onUbah={setCari}
            placeholder="Cari sektor atau subkategori…"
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
          Data sektor gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat data sektor…
        </div>
      ) : (
        <TabelData
          kolom={kolom}
          data={daftar}
          kunciBaris="kunci"
          pesanKosong="Tidak ada sektor yang sesuai."
        />
      )}

      <Modal
        terbuka={Boolean(modalSektor)}
        onTutup={() => setModalSektor(null)}
        judul={modalSektor?.mode === 'tambah' ? 'Tambah sektor' : 'Ubah sektor'}
        keterangan="Kunci sektor dipakai untuk mencocokkan dokumen, jadi tidak diubah saat nama diperbarui."
      >
        {modalSektor && (
          <FormSektor
            mode={modalSektor.mode}
            awal={modalSektor.sektor}
            onSimpan={simpanSektor}
            onBatal={() => setModalSektor(null)}
          />
        )}
      </Modal>

      <Modal
        terbuka={Boolean(modalSub)}
        onTutup={() => setModalSub(null)}
        judul={
          modalSub?.mode === 'tambah' ? 'Tambah subkategori' : 'Ubah subkategori'
        }
      >
        {modalSub && (
          <FormSubkategori
            mode={modalSub.mode}
            namaSektor={modalSub.sektorNama}
            awal={modalSub.sub}
            onSimpan={simpanSub}
            onBatal={() => setModalSub(null)}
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
