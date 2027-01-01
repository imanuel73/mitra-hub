import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import PesanKosong from './PesanKosong'

function bandingkan(nilaiA, nilaiB) {
  if (nilaiA === nilaiB) return 0
  if (nilaiA === null || nilaiA === undefined) return 1
  if (nilaiB === null || nilaiB === undefined) return -1
  if (typeof nilaiA === 'number' && typeof nilaiB === 'number') {
    return nilaiA - nilaiB
  }
  return String(nilaiA).localeCompare(String(nilaiB), 'id', {
    numeric: true,
    sensitivity: 'base',
  })
}

/**
 * Tabel data umum.
 * kolom: [{ kunci, label, render?(baris), kelas?, bisaUrut?, rataKanan? }]
 * kunciBaris: nama field unik, atau fungsi (baris) => string
 */
export default function TabelData({
  kolom,
  data = [],
  kunciBaris = 'id',
  keterangan,
  pesanKosong = 'Belum ada data untuk ditampilkan.',
  awalUrut,
  bisaUrut = true,
  tampilkanNomor = false,
  mulaiNomor = 0,
  onKlikBaris,
}) {
  const [urut, setUrut] = useState(awalUrut ?? null)

  const ambilKunci = (baris, indeks) =>
    typeof kunciBaris === 'function' ? kunciBaris(baris) : (baris[kunciBaris] ?? indeks)

  const barisTampil = useMemo(() => {
    if (!urut) return data
    const kolomUrut = kolom.find((k) => k.kunci === urut.kunci)
    if (!kolomUrut) return data
    const ambilNilai = (baris) =>
      typeof kolomUrut.nilai === 'function'
        ? kolomUrut.nilai(baris)
        : baris[kolomUrut.kunci]

    return [...data].sort((a, b) => {
      const hasil = bandingkan(ambilNilai(a), ambilNilai(b))
      return urut.arah === 'naik' ? hasil : -hasil
    })
  }, [data, kolom, urut])

  const kolomTampil = tampilkanNomor
    ? [
        {
          kunci: '__nomor',
          label: 'No.',
          bisaUrut: false,
          kelas: 'w-12',
          render: (_baris, indeks) => mulaiNomor + indeks + 1,
        },
        ...kolom,
      ]
    : kolom

  const gantiUrut = (kunci) => {
    setUrut((sebelumnya) => {
      if (sebelumnya?.kunci !== kunci) return { kunci, arah: 'naik' }
      if (sebelumnya.arah === 'naik') return { kunci, arah: 'turun' }
      return null
    })
  }

  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface">
      {keterangan && (
        <p className="border-b border-line px-4 py-3 text-xs text-ink-muted">
          {keterangan}
        </p>
      )}

      {barisTampil.length === 0 ? (
        <PesanKosong keterangan={pesanKosong} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-surface-muted/60">
                {kolomTampil.map((k) => {
                  const aktif = urut?.kunci === k.kunci
                  const IkonUrut = !aktif
                    ? ArrowUpDown
                    : urut.arah === 'naik'
                      ? ArrowUp
                      : ArrowDown

                  return (
                    <th
                      key={k.kunci}
                      scope="col"
                      aria-sort={
                        aktif
                          ? urut.arah === 'naik'
                            ? 'ascending'
                            : 'descending'
                          : undefined
                      }
                      className={`whitespace-nowrap px-4 py-3 text-[11px] font-bold uppercase tracking-[0.1em] text-ink-muted ${
                        k.rataKanan ? 'text-right' : ''
                      } ${k.kelas ?? ''}`}
                    >
                      {bisaUrut && k.bisaUrut !== false ? (
                        <button
                          type="button"
                          onClick={() => gantiUrut(k.kunci)}
                          className={`inline-flex items-center gap-1.5 rounded transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                            k.rataKanan ? 'flex-row-reverse' : ''
                          }`}
                        >
                          {k.label}
                          <IkonUrut
                            className={`size-3 ${aktif ? 'text-accent' : 'text-ink-muted/60'}`}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                        </button>
                      ) : (
                        k.label
                      )}
                    </th>
                  )
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {barisTampil.map((baris, indeks) => (
                <tr
                  key={ambilKunci(baris, indeks)}
                  onClick={
                    onKlikBaris
                      ? (event) => {
                          if (event.target.closest('a, button')) return
                          onKlikBaris(baris)
                        }
                      : undefined
                  }
                  className={`align-top transition-colors hover:bg-surface-muted/40 ${
                    onKlikBaris ? 'cursor-pointer' : ''
                  }`}
                >
                  {kolomTampil.map((k) => (
                    <td
                      key={k.kunci}
                      className={`px-4 py-3 text-ink ${
                        k.rataKanan ? 'text-right' : ''
                      } ${k.kelas ?? ''}`}
                    >
                      {k.render ? k.render(baris, indeks) : (baris[k.kunci] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
