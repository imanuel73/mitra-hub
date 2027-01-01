import { useState } from 'react'
import { Building2, Save } from 'lucide-react'
import PageHeader from '../../components/layout/PageHeader'
import Button from '../../components/ui/Button'
import Notifikasi from '../../components/ui/Notifikasi'
import StatusAktifBadge from '../../components/ui/StatusAktifBadge'
import useMuatData from '../../hooks/useMuatData'
import { useAuth } from '../../context/AuthContext'
import {
  ambilProfilOpd,
  perbaruiKontakOpd,
} from '../../services/opdDokumenService'

const KELAS_INPUT =
  'w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'

function FormProfilOpd({ awal, onSimpan }) {
  const [nilai, setNilai] = useState({
    penanggungJawab: awal?.penanggungJawab ?? '',
    email: awal?.email ?? '',
    deskripsi: awal?.deskripsi ?? '',
  })
  const [galat, setGalat] = useState({})
  const [proses, setProses] = useState(false)

  const ubah = (kunci) => (event) => {
    setNilai((sebelumnya) => ({ ...sebelumnya, [kunci]: event.target.value }))
    setGalat((sebelumnya) => ({ ...sebelumnya, [kunci]: undefined, umum: undefined }))
  }

  const kirim = async (event) => {
    event.preventDefault()
    const galatBaru = {}
    if (!nilai.penanggungJawab.trim()) {
      galatBaru.penanggungJawab = 'Kontak penanggung jawab wajib diisi.'
    }
    if (!nilai.email.trim()) {
      galatBaru.email = 'Email OPD wajib diisi.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nilai.email.trim())) {
      galatBaru.email = 'Format email OPD tidak valid.'
    }
    if (nilai.deskripsi.trim().length > 500) {
      galatBaru.deskripsi = 'Deskripsi OPD maksimal 500 karakter.'
    }
    setGalat(galatBaru)
    if (Object.keys(galatBaru).length > 0) return

    setProses(true)
    try {
      await onSimpan(nilai)
    } catch (kesalahan) {
      setGalat({ umum: kesalahan.message })
    } finally {
      setProses(false)
    }
  }

  return (
    <form onSubmit={kirim} noValidate className="space-y-4">
      <div>
        <label
          htmlFor="profil-penanggung-jawab"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Kontak penanggung jawab <span className="text-accent">*</span>
        </label>
        <input
          id="profil-penanggung-jawab"
          type="text"
          value={nilai.penanggungJawab}
          onChange={ubah('penanggungJawab')}
          aria-invalid={Boolean(galat.penanggungJawab)}
          placeholder="Nama penanggung jawab"
          className={KELAS_INPUT}
        />
        {galat.penanggungJawab && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.penanggungJawab}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="profil-email"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Email OPD <span className="text-accent">*</span>
        </label>
        <input
          id="profil-email"
          type="email"
          value={nilai.email}
          onChange={ubah('email')}
          aria-invalid={Boolean(galat.email)}
          placeholder="nama@mitrahub.go.id"
          className={KELAS_INPUT}
        />
        {galat.email && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.email}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="profil-deskripsi"
          className="mb-1.5 block text-sm font-semibold text-ink"
        >
          Deskripsi OPD
        </label>
        <textarea
          id="profil-deskripsi"
          rows={4}
          maxLength={500}
          value={nilai.deskripsi}
          onChange={ubah('deskripsi')}
          aria-invalid={Boolean(galat.deskripsi)}
          placeholder="Tugas dan lingkup OPD (opsional)"
          className={KELAS_INPUT}
        />
        <p className="mt-1.5 text-xs text-ink-muted">
          {nilai.deskripsi.trim().length}/500 karakter
        </p>
        {galat.deskripsi && (
          <p role="alert" className="mt-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
            {galat.deskripsi}
          </p>
        )}
      </div>

      {galat.umum && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-xs font-semibold text-red-700 dark:text-red-300"
        >
          {galat.umum}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="submit" Ikon={Save} disabled={proses}>
          {proses ? 'Menyimpan…' : 'Simpan Perubahan'}
        </Button>
      </div>
    </form>
  )
}

export default function ProfilOpd() {
  const { pengguna, refreshUser } = useAuth()
  const [versi, setVersi] = useState(0)
  const [notifikasi, setNotifikasi] = useState(null)

  const { data: profil, memuat, galat } = useMuatData(
    () => ambilProfilOpd({ pengguna }),
    [pengguna?.peran, pengguna?.opd, pengguna?.opdNama, versi],
  )

  const simpan = async (nilai) => {
    await perbaruiKontakOpd({
      pengguna,
      penanggungJawab: nilai.penanggungJawab,
      email: nilai.email,
      deskripsi: nilai.deskripsi,
    })
    refreshUser()
    setNotifikasi({
      jenis: 'sukses',
      teks: 'Kontak dan deskripsi OPD berhasil diperbarui.',
    })
    setVersi((sebelumnya) => sebelumnya + 1)
  }

  return (
    <>
      <PageHeader
        label="Profil OPD"
        judul="Profil organisasi perangkat daerah Anda"
        keterangan="Lihat identitas OPD Anda dan perbarui kontak penanggung jawab, email, serta deskripsi. Nama dan kode OPD hanya dapat diubah Admin melalui menu Data OPD."
        aksi={
          profil ? <StatusAktifBadge aktif={profil.aktif} /> : undefined
        }
      />

      <Notifikasi notifikasi={notifikasi} onTutup={() => setNotifikasi(null)} />

      {galat ? (
        <div className="rounded-card border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-700 dark:text-red-300">
          Profil OPD gagal dimuat. Coba muat ulang halaman.
        </div>
      ) : memuat || !profil ? (
        <div
          aria-busy="true"
          className="rounded-card border border-line bg-surface p-8 text-center text-sm text-ink-muted"
        >
          Memuat profil OPD…
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <section className="rounded-card border border-line bg-surface p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                <Building2 className="size-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
                Identitas OPD
              </h2>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Nama OPD
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">{profil.nama}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Kode OPD
                  </dt>
                  <dd className="mt-0.5 font-semibold text-ink">{profil.kode}</dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Status
                  </dt>
                  <dd className="mt-1">
                    <StatusAktifBadge aktif={profil.aktif} />
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Deskripsi
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-ink">
                    {profil.deskripsi || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Kontak penanggung jawab
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {profil.penanggungJawab || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    Email
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">{profil.email || '—'}</dd>
                </div>
              </dl>
              <p className="mt-4 rounded-xl border border-line bg-surface-muted/50 p-3 text-xs leading-relaxed text-ink-muted">
                Nama dan kode OPD hanya dapat diubah Admin melalui menu Data OPD.
                Operator OPD hanya dapat mengubah kontak penanggung jawab, email,
                dan deskripsi.
              </p>
            </section>

            <section className="rounded-card border border-line bg-surface p-5">
              <h2 className="text-sm font-bold text-ink">Ubah kontak dan deskripsi</h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                Perubahan disimpan untuk OPD Anda sendiri dan tercatat di riwayat
                aktivitas.
              </p>
              <div className="mt-4">
                <FormProfilOpd key={profil.kunci} awal={profil} onSimpan={simpan} />
              </div>
            </section>
          </div>

          <div className="space-y-4">
            <section className="rounded-card border border-line bg-surface p-5">
              <h2 className="text-sm font-bold text-ink">Ringkasan dokumen</h2>
              <p className="mt-1 text-xs text-ink-muted">
                Total {profil.totalDokumen} dokumen milik {profil.nama}.
              </p>
              <ul className="mt-3 space-y-2">
                {profil.jumlahPerStatus.map((item) => (
                  <li
                    key={item.kunci}
                    className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface-muted/30 px-3 py-2 text-sm"
                  >
                    <span className="text-ink">{item.label}</span>
                    <span className="font-bold text-ink">{item.jumlah}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </>
  )
}
