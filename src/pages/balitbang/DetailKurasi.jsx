import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Lock,
  Plus,
  Tags,
  TriangleAlert,
  X,
} from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import ConfirmModal from '../../components/ui/ConfirmModal'
import Notifikasi from '../../components/ui/Notifikasi'
import PesanKosong from '../../components/ui/PesanKosong'
import VerifikasiBadge from '../../components/ui/VerifikasiBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import { formatTanggal } from '../../utils/tanggal'
import {
  detailKurasiDokumen,
  simpanKlasifikasiDokumen,
} from '../../services/kurasiService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function Bagian({ judul, id, children, className = '' }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-judul`}
      className={`rounded-card border border-line bg-surface p-5 ${className}`}
    >
      <h2 id={`${id}-judul`} className="text-sm font-bold text-ink">
        {judul}
      </h2>
      {children}
    </section>
  )
}

function samaDaftarKataKunci(a, b) {
  if (a.length !== b.length) return false
  return a.every(
    (kata, indeks) => kata.trim().toLowerCase() === String(b[indeks] ?? '').trim().toLowerCase(),
  )
}

function hitungPerubahan(dokumen, form, opsi) {
  const daftar = []
  if (!dokumen || !form) return daftar
  const sektorLama =
    opsi?.sektor?.find((item) => item.nilai === dokumen.sektor)?.label ??
    dokumen.sektorNama ??
    dokumen.sektor
  const sektorBaru =
    opsi?.sektor?.find((item) => item.nilai === form.sektor)?.label ?? form.sektor
  if ((form.sektor ?? '') !== (dokumen.sektor ?? '')) {
    daftar.push({ label: 'Sektor', lama: sektorLama, baru: sektorBaru })
  }
  if ((form.subbidang ?? '').trim() !== (dokumen.subbidang ?? '').trim()) {
    daftar.push({
      label: 'Subbidang',
      lama: dokumen.subbidang || '—',
      baru: (form.subbidang ?? '').trim() || '—',
    })
  }
  if ((form.jenis ?? '') !== (dokumen.jenis ?? '')) {
    const jenisLama =
      opsi?.jenis?.find((item) => item.nilai === dokumen.jenis)?.label ??
      dokumen.jenisNama ??
      dokumen.jenis
    const jenisBaru =
      opsi?.jenis?.find((item) => item.nilai === form.jenis)?.label ?? form.jenis
    daftar.push({ label: 'Jenis dokumen', lama: jenisLama, baru: jenisBaru })
  }
  if (!samaDaftarKataKunci(form.kataKunci ?? [], dokumen.kataKunci ?? [])) {
    daftar.push({
      label: 'Kata kunci',
      lama: (dokumen.kataKunci ?? []).join(', ') || '—',
      baru: (form.kataKunci ?? []).join(', ') || '—',
    })
  }
  return daftar
}

function FormKurasi({ dokumen, form, opsi, onUbah, onAjukan, onBatal, proses }) {
  const [kataBaru, setKataBaru] = useState('')

  const sektorTerpilih = (opsi?.sektor ?? []).find(
    (item) => item.nilai === form.sektor,
  )
  const subbidangOpsi = sektorTerpilih?.subkategori ?? []
  const subbidangDiLuarDaftar =
    form.subbidang && !subbidangOpsi.includes(form.subbidang)
  const kataKunciStandarBelum = (opsi?.kataKunci ?? []).filter(
    (kata) =>
      !(form.kataKunci ?? []).some(
        (dipilih) => dipilih.toLowerCase() === kata.toLowerCase(),
      ),
  )

  const tambahKata = (kata) => {
    const bersih = String(kata ?? '').trim()
    if (!bersih) return
    if (
      (form.kataKunci ?? []).some(
        (dipilih) => dipilih.toLowerCase() === bersih.toLowerCase(),
      )
    ) {
      return
    }
    onUbah({ ...form, kataKunci: [...(form.kataKunci ?? []), bersih] })
  }

  const hapusKata = (kata) => {
    onUbah({
      ...form,
      kataKunci: (form.kataKunci ?? []).filter((dipilih) => dipilih !== kata),
    })
  }

  const kirim = (event) => {
    event.preventDefault()
    let formAkhir = form
    const kataTambahan = kataBaru.trim()
    if (
      kataTambahan &&
      !(form.kataKunci ?? []).some(
        (dipilih) => dipilih.toLowerCase() === kataTambahan.toLowerCase(),
      )
    ) {
      formAkhir = {
        ...form,
        kataKunci: [...(form.kataKunci ?? []), kataTambahan],
      }
      onUbah(formAkhir)
      setKataBaru('')
    }
    onAjukan(formAkhir)
  }

  return (
    <form onSubmit={kirim} className="space-y-5">
      <div>
        <label htmlFor="kurasi-sektor" className="mb-1.5 block text-sm font-semibold text-ink">
          Sektor <span className="text-accent">*</span>
        </label>
        <select
          id="kurasi-sektor"
          value={form.sektor ?? ''}
          onChange={(event) =>
            onUbah({ ...form, sektor: event.target.value, subbidang: '' })
          }
          className={`${KELAS_INPUT} cursor-pointer`}
          disabled={proses}
        >
          <option value="">Pilih sektor</option>
          {(opsi?.sektor ?? []).map((item) => (
            <option key={item.nilai} value={item.nilai}>
              {item.label}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-ink-muted">
          Pilihan berasal dari data master Kategori dan Sektor.
        </p>
      </div>

      <div>
        <label htmlFor="kurasi-subbidang" className="mb-1.5 block text-sm font-semibold text-ink">
          Subbidang
        </label>
        <select
          id="kurasi-subbidang"
          value={form.subbidang ?? ''}
          onChange={(event) => onUbah({ ...form, subbidang: event.target.value })}
          className={`${KELAS_INPUT} cursor-pointer`}
          disabled={proses || !sektorTerpilih}
        >
          <option value="">Belum ada subbidang</option>
          {subbidangDiLuarDaftar && (
            <option value={form.subbidang}>{form.subbidang} (nilai saat ini)</option>
          )}
          {subbidangOpsi.map((nama) => (
            <option key={nama} value={nama}>
              {nama}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-ink-muted">
          Pilih subkategori aktif dari sektor yang dipilih.
        </p>
      </div>

      <div>
        <label htmlFor="kurasi-jenis" className="mb-1.5 block text-sm font-semibold text-ink">
          Jenis dokumen <span className="text-accent">*</span>
        </label>
        <select
          id="kurasi-jenis"
          value={form.jenis ?? ''}
          onChange={(event) => onUbah({ ...form, jenis: event.target.value })}
          className={`${KELAS_INPUT} cursor-pointer`}
          disabled={proses}
        >
          <option value="">Pilih jenis dokumen</option>
          {(opsi?.jenis ?? []).map((item) => (
            <option key={item.nilai} value={item.nilai}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-1.5 text-sm font-semibold text-ink">Kata kunci</p>
        <div className="flex min-h-10 flex-wrap gap-1.5 rounded-xl border border-line bg-surface-muted/30 p-2">
          {(form.kataKunci ?? []).length === 0 ? (
            <span className="px-1 py-1 text-xs text-ink-muted">Belum ada kata kunci.</span>
          ) : (
            form.kataKunci.map((kata) => (
              <span
                key={kata}
                className="inline-flex items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-line"
              >
                {kata}
                <button
                  type="button"
                  onClick={() => hapusKata(kata)}
                  aria-label={`Hapus kata kunci ${kata}`}
                  disabled={proses}
                  className="grid size-4 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
                >
                  <X className="size-3" strokeWidth={2} aria-hidden="true" />
                </button>
              </span>
            ))
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-2">
          <div className="flex min-w-56 flex-1 gap-2">
            <input
              id="kurasi-kata-kunci-baru"
              type="text"
              value={kataBaru}
              onChange={(event) => setKataBaru(event.target.value)}
              placeholder="Tambah kata kunci…"
              disabled={proses}
              className={KELAS_INPUT}
            />
            <Button
              varian="kedua"
              Ikon={Plus}
              onClick={() => {
                tambahKata(kataBaru)
                setKataBaru('')
              }}
              disabled={proses || !kataBaru.trim()}
            >
              Tambah
            </Button>
          </div>
        </div>

        {kataKunciStandarBelum.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
              Kata kunci standar
            </p>
            <div className="flex flex-wrap gap-1.5">
              {kataKunciStandarBelum.map((kata) => (
                <button
                  key={kata}
                  type="button"
                  onClick={() => tambahKata(kata)}
                  disabled={proses}
                  className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Plus className="size-3" strokeWidth={2} aria-hidden="true" />
                  {kata}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="mt-2 text-xs text-ink-muted">
          Kata kunci standar berasal dari data master Kata Kunci Standar; kata kunci
          khusus juga dapat ditambahkan.
        </p>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <Button varian="kedua" onClick={onBatal} disabled={proses}>
          Batal
        </Button>
        <Button type="submit" disabled={proses || !form.sektor || !form.jenis}>
          {proses ? 'Menyimpan…' : 'Simpan Klasifikasi'}
        </Button>
      </div>
    </form>
  )
}

export default function DetailKurasi() {
  const { id } = useParams()
  const { pengguna } = useAuth()

  const [form, setForm] = useState(null)
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)
  const [konfirmasi, setKonfirmasi] = useState(null)
  const [sedangProses, setSedangProses] = useState(false)

  const { data, memuat, galat } = useMuatData(
    () => detailKurasiDokumen(id, { pengguna }),
    [id, pengguna?.peran, pengguna?.email, pengguna?.nama, versi],
  )

  const dokumen = data?.dokumen
  const dokumenMirip = data?.dokumenMirip ?? []
  const opsi = data?.opsi

  useEffect(() => {
    if (!dokumen) return
    setForm({
      sektor: dokumen.sektor ?? '',
      subbidang: dokumen.subbidang ?? '',
      jenis: dokumen.jenis ?? '',
      kataKunci: [...(dokumen.kataKunci ?? [])],
    })
  }, [dokumen])

  const ajukanSimpan = (formAkhir) => {
    setForm(formAkhir)
    const perubahan = hitungPerubahan(dokumen, formAkhir, opsi)
    if (perubahan.length === 0) {
      setNotifikasi({
        jenis: 'galat',
        teks: 'Tidak ada perubahan klasifikasi untuk disimpan.',
      })
      return
    }
    setNotifikasi(null)
    setKonfirmasi({ form: formAkhir, perubahan })
  }

  const simpan = async () => {
    if (!konfirmasi) return
    setSedangProses(true)
    try {
      await simpanKlasifikasiDokumen(id, konfirmasi.form, { pengguna })
      setKonfirmasi(null)
      setNotifikasi({
        jenis: 'sukses',
        teks: 'Klasifikasi dokumen berhasil disimpan. Perubahan tercatat di riwayat dokumen dan riwayat aktivitas.',
      })
      setVersi((nilai) => nilai + 1)
    } catch (kesalahan) {
      setKonfirmasi(null)
      setNotifikasi({ jenis: 'galat', teks: kesalahan.message })
    } finally {
      setSedangProses(false)
    }
  }

  const TautanKembali = (
    <Link
      to="/balitbang/kurasi"
      className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden="true" />
      Kembali ke kurasi
    </Link>
  )

  if (memuat) {
    return (
      <>
        <PageHeader
          label="Kurasi dan Klasifikasi"
          judul="Detail kurasi dokumen"
          aksi={TautanKembali}
        />
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat detail kurasi…
        </div>
      </>
    )
  }

  if (galat) {
    return (
      <>
        <PageHeader
          label="Kurasi dan Klasifikasi"
          judul="Detail kurasi dokumen"
          aksi={TautanKembali}
        />
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          {galat.message || 'Detail kurasi gagal dimuat. Coba muat ulang halaman.'}
        </div>
      </>
    )
  }

  if (!dokumen) {
    return (
      <>
        <PageHeader
          label="Kurasi dan Klasifikasi"
          judul="Detail kurasi dokumen"
          aksi={TautanKembali}
        />
        <div className="rounded-card border border-line bg-surface">
          <PesanKosong
            judul="Dokumen tidak ditemukan"
            keterangan="Dokumen mungkin sudah diarsipkan atau alamatnya salah."
          />
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        label="Kurasi dan Klasifikasi"
        judul={dokumen.judul}
        keterangan={`${dokumen.kode} · ${dokumen.opdNama} · ${dokumen.tahun}`}
        aksi={
          <span className="flex flex-wrap items-center gap-2">
            {TautanKembali}
            <Link
              to={`/balitbang/dokumen/${dokumen.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-surface-muted"
            >
              <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
              Buka detail dokumen
            </Link>
          </span>
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      {dokumenMirip.length > 0 && (
        <div
          role="status"
          className="mb-4 rounded-card border border-amber-500/30 bg-amber-500/10 p-4"
        >
          <div className="flex items-start gap-2">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-amber-800 dark:text-amber-200">
                Sistem menemukan dokumen lain yang memiliki kemiripan
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-700 dark:text-amber-300">
                Kemiripan bukan duplikat. Dokumen tidak ditolak atau dihapus
                otomatis; periksa daftar berikut sebelum mengubah klasifikasi.
              </p>
              <ul className="mt-3 space-y-2">
                {dokumenMirip.map((mirip) => (
                  <li
                    key={mirip.id}
                    className="rounded-xl border border-amber-500/25 bg-surface p-3"
                  >
                    <Link
                      to={`/balitbang/kurasi/${mirip.id}`}
                      className="text-sm font-semibold text-ink underline-offset-2 hover:text-accent hover:underline"
                    >
                      {mirip.judul}
                    </Link>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {mirip.kode} · {mirip.opdNama} · {mirip.tahun}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      Alasan: {mirip.alasan.join('; ')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Bagian judul="Substansi kajian milik OPD (hanya baca)" id="substansi-kajian">
            <p className="mt-2 flex items-start gap-2 rounded-xl border border-line bg-surface-muted/40 p-3 text-xs leading-relaxed text-ink-muted">
              <Lock
                className="mt-0.5 size-4 shrink-0 text-accent"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Judul, tahun, ringkasan, penyusun, dan berkas tidak dapat diubah di
              halaman kurasi. Bila perlu perbaikan substansi, Admin mengembalikan
              dokumen untuk perbaikan melalui halaman detail dokumen.
            </p>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Judul
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{dokumen.judul}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  OPD
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{dokumen.opdNama}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Tahun
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{dokumen.tahun}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Penyusun
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{dokumen.penyusun || '—'}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Berkas
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {dokumen.berkas?.nama ?? 'Berkas contoh (metadata saja)'}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Status
                </dt>
                <dd className="mt-1">
                  <VerifikasiBadge status={dokumen.statusVerifikasi} />
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                  Ringkasan
                </dt>
                <dd className="mt-0.5 text-sm leading-relaxed text-ink">
                  {dokumen.ringkasan || '—'}
                </dd>
              </div>
            </dl>
          </Bagian>

          <Bagian judul="Klasifikasi yang dapat diperbaiki" id="form-kurasi">
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Pilih sektor, subbidang, jenis dokumen, dan kata kunci. Setiap
              perubahan dikonfirmasi dan dicatat nilai lama serta nilai barunya.
            </p>
            {form && opsi && (
              <div className="mt-4">
                <FormKurasi
                  dokumen={dokumen}
                  form={form}
                  opsi={opsi}
                  onUbah={setForm}
                  onAjukan={ajukanSimpan}
                  onBatal={() => {
                    setForm({
                      sektor: dokumen.sektor ?? '',
                      subbidang: dokumen.subbidang ?? '',
                      jenis: dokumen.jenis ?? '',
                      kataKunci: [...(dokumen.kataKunci ?? [])],
                    })
                    setNotifikasi(null)
                  }}
                  proses={sedangProses}
                />
              </div>
            )}
          </Bagian>
        </div>

        <div className="space-y-4">
          <Bagian judul="Kelengkapan metadata" id="kelengkapan-metadata">
            <div className="mt-3 flex items-center justify-between gap-3">
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                  dokumen.kelengkapan.jumlah === dokumen.kelengkapan.total
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                }`}
              >
                {dokumen.kelengkapan.teks}
              </span>
              <Tags className="size-4 text-ink-muted" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <ul className="mt-4 space-y-2">
              {dokumen.kelengkapan.rincian.map((butir) => (
                <li
                  key={butir.kunci}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span className="text-ink-muted">{butir.label}</span>
                  <span
                    className={`font-semibold ${
                      butir.terisi
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {butir.terisi ? 'Ada' : 'Belum ada'}
                  </span>
                </li>
              ))}
            </ul>
            {dokumen.kelengkapan.peringatan.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-amber-800 dark:text-amber-200">
                  Perlu dilengkapi
                </p>
                <ul className="mt-1.5 space-y-1">
                  {dokumen.kelengkapan.peringatan.map((item) => (
                    <li
                      key={item.kode}
                      className="flex items-start gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300"
                    >
                      <TriangleAlert
                        className="mt-0.5 size-3.5 shrink-0"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Bagian>

          <Bagian judul="Informasi dokumen" id="informasi-kurasi">
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Pengunggah</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.pengunggah || '—'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Tanggal unggah</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {formatTanggal(dokumen.tanggalUnggah)}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Verifikator</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.verifikator || 'Belum ditugaskan'}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-xs text-ink-muted">Sumber</dt>
                <dd className="text-right text-xs font-semibold text-ink">
                  {dokumen.sumber || '—'}
                </dd>
              </div>
            </dl>
          </Bagian>
        </div>
      </div>

      <ConfirmModal
        terbuka={Boolean(konfirmasi)}
        onTutup={() => {
          if (!sedangProses) setKonfirmasi(null)
        }}
        judul="Simpan perubahan klasifikasi"
        keterangan={`${dokumen.kode} · ${dokumen.judul}`}
        labelKonfirmasi="Ya, Simpan Klasifikasi"
        onKonfirmasi={simpan}
        sedangProses={sedangProses}
      >
        <p className="text-sm leading-relaxed text-ink">
          Perubahan berikut akan dicatat di riwayat dokumen dan riwayat aktivitas:
        </p>
        <ul className="mt-3 space-y-2">
          {(konfirmasi?.perubahan ?? []).map((item) => (
            <li
              key={item.label}
              className="rounded-xl border border-line bg-surface-muted/40 p-3 text-xs"
            >
              <p className="font-bold text-ink">{item.label}</p>
              <p className="mt-1 text-ink-muted">
                Lama: <span className="font-semibold text-ink">{item.lama}</span>
              </p>
              <p className="mt-0.5 text-ink-muted">
                Baru: <span className="font-semibold text-emerald-700 dark:text-emerald-300">{item.baru}</span>
              </p>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
          <CheckCircle2 className="size-3.5 text-emerald-600" strokeWidth={1.75} aria-hidden="true" />
          Judul, tahun, ringkasan, penyusun, dan berkas tidak berubah.
        </p>
      </ConfirmModal>
    </>
  )
}
