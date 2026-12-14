import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import PageHeader from '../components/layout/PageHeader'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import TabelData from '../components/ui/TabelData'
import Paginasi from '../components/ui/Paginasi'
import KotakPencarian from '../components/ui/KotakPencarian'
import PilihFilter from '../components/ui/PilihFilter'
import Modal from '../components/ui/Modal'
import UnggahBerkas from '../components/ui/UnggahBerkas'
import KotakCentang from '../components/ui/KotakCentang'
import VerifikasiBadge from '../components/ui/VerifikasiBadge'
import PublikasiBadge from '../components/ui/PublikasiBadge'
import PesanKosong from '../components/ui/PesanKosong'
import { STATUS_VERIFIKASI, STATUS_PUBLIKASI, ambilStatus } from '../constants/statusDokumen'
import { SEKTOR, ambilSektor } from '../constants/sektor'
import { JENIS_DOKUMEN, ambilJenisDokumen } from '../constants/jenisDokumen'

// Data contoh hanya untuk halaman demo. Data asli masuk pada sesi 4.
const CONTOH_DOKUMEN = [
  {
    id: 'kaj-01',
    judul: 'Peta Jalan Pengembangan UMKM Kota',
    opd: 'Dinas Koperasi dan UKM',
    tahun: 2026,
    sektor: 'ekonomi',
    jenis: 'kajian_teknis',
    verifikasi: 'terverifikasi',
    publikasi: 'dipublikasikan',
  },
  {
    id: 'kaj-02',
    judul: 'Evaluasi Layanan Air Bersih Perkotaan',
    opd: 'Perumda Air Minum',
    tahun: 2025,
    sektor: 'infrastruktur',
    jenis: 'evaluasi',
    verifikasi: 'menunggu_verifikasi',
    publikasi: 'belum_dipublikasikan',
  },
  {
    id: 'kaj-03',
    judul: 'Kajian Angka Partisipasi Sekolah Menengah',
    opd: 'Dinas Pendidikan',
    tahun: 2026,
    sektor: 'pendidikan',
    jenis: 'penelitian',
    verifikasi: 'perlu_perbaikan',
    publikasi: 'belum_dipublikasikan',
  },
  {
    id: 'kaj-04',
    judul: 'Studi Kelayakan Pasar Induk Terpadu',
    opd: 'Dinas Perdagangan',
    tahun: 2024,
    sektor: 'ekonomi',
    jenis: 'studi_kelayakan',
    verifikasi: 'dalam_pemeriksaan',
    publikasi: 'belum_dipublikasikan',
  },
  {
    id: 'kaj-05',
    judul: 'Rencana Induk Penanganan Sampah',
    opd: 'Dinas Lingkungan Hidup',
    tahun: 2026,
    sektor: 'lingkungan',
    jenis: 'rencana_induk',
    verifikasi: 'menunggu_persetujuan',
    publikasi: 'belum_dipublikasikan',
  },
]

const PER_HALAMAN = 3

export default function Komponen() {
  const [cari, setCari] = useState('')
  const [filterSektor, setFilterSektor] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [modalTerbuka, setModalTerbuka] = useState(false)
  const [berkas, setBerkas] = useState(null)
  const [checklist, setChecklist] = useState({ berkas: true, judul: false })

  const hasil = useMemo(() => {
    const kata = cari.trim().toLowerCase()
    return CONTOH_DOKUMEN.filter((dokumen) => {
      const cocokKata =
        !kata ||
        dokumen.judul.toLowerCase().includes(kata) ||
        dokumen.opd.toLowerCase().includes(kata)
      const cocokSektor = !filterSektor || dokumen.sektor === filterSektor
      const cocokStatus = !filterStatus || dokumen.verifikasi === filterStatus
      return cocokKata && cocokSektor && cocokStatus
    })
  }, [cari, filterSektor, filterStatus])

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN))
  const halamanAman = Math.min(halaman, totalHalaman)
  const barisHalaman = hasil.slice(
    (halamanAman - 1) * PER_HALAMAN,
    halamanAman * PER_HALAMAN,
  )

  const aturUlangHalaman = (setter) => (nilai) => {
    setter(nilai)
    setHalaman(1)
  }

  const kolom = [
    { kunci: 'judul', label: 'Judul Kajian', kelas: 'min-w-[16rem] font-semibold' },
    { kunci: 'opd', label: 'OPD' },
    { kunci: 'tahun', label: 'Tahun', rataKanan: true },
    {
      kunci: 'sektor',
      label: 'Sektor',
      render: (baris) => <Badge>{ambilSektor(baris.sektor)?.nama ?? '—'}</Badge>,
    },
    {
      kunci: 'jenis',
      label: 'Jenis',
      render: (baris) => ambilJenisDokumen(baris.jenis)?.nama ?? '—',
    },
    {
      kunci: 'verifikasi',
      label: 'Status',
      render: (baris) => <VerifikasiBadge status={baris.verifikasi} />,
    },
    {
      kunci: 'aksi',
      label: 'Aksi',
      bisaUrut: false,
      rataKanan: true,
      render: () => (
        <span className="inline-flex justify-end gap-1">
          <Button varian="halus" ukuran="kecil" Ikon={Pencil} aria-label="Ubah dokumen">
            Ubah
          </Button>
          <Button varian="halus" ukuran="kecil" Ikon={Trash2} aria-label="Hapus dokumen">
            Hapus
          </Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <PageHeader
        label="Sesi 3 — Komponen Bersama"
        judul="Komponen antarmuka MITRA HUB"
        keterangan="Halaman demo untuk memeriksa tampilan komponen dasar sebelum dipakai pada halaman fitur. Semua label memakai Bahasa Indonesia dan data status, sektor, serta jenis dokumen diambil dari konstanta pusat."
        aksi={
          <Button Ikon={Plus} onClick={() => setModalTerbuka(true)}>
            Buka contoh modal
          </Button>
        }
      />

      <section aria-labelledby="judul-tombol" className="mb-6 rounded-card border border-line bg-surface p-5">
        <h2 id="judul-tombol" className="text-sm font-bold text-ink">
          Tombol dan badge
        </h2>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button>Utama</Button>
          <Button varian="kedua">Kedua</Button>
          <Button varian="halus">Halus</Button>
          <Button disabled>Nonaktif</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge nada="netral">Netral</Badge>
          <Badge nada="aksen">Aksen</Badge>
          <Badge nada="gelap">Gelap</Badge>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {STATUS_VERIFIKASI.map((status) => (
            <VerifikasiBadge key={status} status={status} />
          ))}
          {STATUS_PUBLIKASI.map((status) => (
            <PublikasiBadge key={status} status={status} />
          ))}
        </div>
        <dl className="mt-4 grid gap-2 text-xs text-ink-muted sm:grid-cols-2">
          {STATUS_VERIFIKASI.slice(0, 4).map((status) => (
            <div key={status} className="flex gap-2">
              <dt className="font-semibold text-ink">{ambilStatus(status)?.label}</dt>
              <dd>{ambilStatus(status)?.keterangan}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="judul-tabel" className="mb-6">
        <h2 id="judul-tabel" className="mb-3 text-sm font-bold text-ink">
          Pencarian, filter, tabel, dan paginasi
        </h2>

        <div className="mb-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_14rem_14rem] lg:items-end">
          <div className="lg:pb-0.5">
            <label
              htmlFor="cari-dokumen"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
            >
              Pencarian
            </label>
            <KotakPencarian
              id="cari-dokumen"
              nilai={cari}
              onUbah={aturUlangHalaman(setCari)}
              label="Cari judul atau OPD"
              placeholder="Cari judul atau OPD…"
            />
          </div>
          <PilihFilter
            label="Sektor"
            nilai={filterSektor}
            onUbah={aturUlangHalaman(setFilterSektor)}
            opsi={SEKTOR.map((sektor) => ({ nilai: sektor.kunci, label: sektor.nama }))}
            semua="Semua sektor"
          />
          <PilihFilter
            label="Status verifikasi"
            nilai={filterStatus}
            onUbah={aturUlangHalaman(setFilterStatus)}
            opsi={STATUS_VERIFIKASI.map((status) => ({
              nilai: status,
              label: ambilStatus(status)?.label ?? status,
            }))}
            semua="Semua status"
          />
        </div>

        <TabelData
          kolom={kolom}
          data={barisHalaman}
          kunciBaris="id"
          pesanKosong="Tidak ada dokumen yang cocok dengan kata kunci atau filter."
        />

        <Paginasi
          halaman={halamanAman}
          totalHalaman={totalHalaman}
          onGanti={setHalaman}
          label="halaman data"
        />
      </section>

      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="judul-unggah" className="rounded-card border border-line bg-surface p-5">
          <h2 id="judul-unggah" className="text-sm font-bold text-ink">
            Unggah berkas
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Menerima tarik-lepas dan pemeriksaan format serta ukuran berkas.
          </p>
          <div className="mt-4">
            <UnggahBerkas berkas={berkas} onPilih={setBerkas} onHapus={() => setBerkas(null)} />
          </div>
        </section>

        <section aria-labelledby="judul-checklist" className="rounded-card border border-line bg-surface p-5">
          <h2 id="judul-checklist" className="text-sm font-bold text-ink">
            Butir checklist
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Pemeriksaan wajib dan opsional dibedakan.
          </p>
          <div className="mt-4 space-y-2">
            <KotakCentang
              label="File berhasil diunggah"
              keterangan="File utama tersedia dan dapat dibuka."
              wajib
              dicentang={checklist.berkas}
              onUbah={(nilai) => setChecklist((lama) => ({ ...lama, berkas: nilai }))}
            />
            <KotakCentang
              label="Judul dokumen tersedia"
              keterangan="Judul menjelaskan isi kajian."
              wajib
              dicentang={checklist.judul}
              onUbah={(nilai) => setChecklist((lama) => ({ ...lama, judul: nilai }))}
            />
            <KotakCentang
              label="Kata kunci terisi"
              keterangan="Membantu pencarian di repository."
              dicentang={false}
              disabled
            />
          </div>
        </section>
      </div>

      <section aria-labelledby="judul-kosong" className="rounded-card border border-line bg-surface">
        <h2 id="judul-kosong" className="border-b border-line px-4 py-3 text-sm font-bold text-ink">
          Keadaan kosong
        </h2>
        <PesanKosong keterangan="Contoh tampilan saat belum ada dokumen pada antrean." />
      </section>

      <Modal
        terbuka={modalTerbuka}
        onTutup={() => setModalTerbuka(false)}
        judul="Contoh dialog"
        keterangan="Dialog memakai role dialog, menutup dengan tombol Escape, dan mengembalikan fokus ke tombol pembuka."
        aksi={
          <>
            <Button varian="kedua" onClick={() => setModalTerbuka(false)}>
              Batal
            </Button>
            <Button onClick={() => setModalTerbuka(false)}>Simpan contoh</Button>
          </>
        }
      >
        <p className="rounded-xl bg-surface-muted p-3 text-sm leading-relaxed text-ink-muted">
          Isi dialog diletakkan di sini. Untuk sekarang tidak ada data yang disimpan.
        </p>
      </Modal>
    </>
  )
}
