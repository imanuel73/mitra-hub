import { useId } from 'react'

export default function PilihFilter({
  label = 'Filter',
  nilai = '',
  onUbah,
  opsi = [],
  semua = 'Semua',
  id: idMasukan,
  className = '',
}) {
  const idOtomatis = useId()
  const id = idMasukan ?? idOtomatis

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted"
      >
        {label}
      </label>
      <select
        id={id}
        value={nilai}
        onChange={(event) => onUbah?.(event.target.value)}
        className="w-full cursor-pointer appearance-none rounded-xl border border-line bg-surface bg-[url('data:image/svg+xml;charset=UTF-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 20 20%22 fill=%22%235c5c62%22%3E%3Cpath d=%22M5.5 7.5l4.5 4.5 4.5-4.5z%22/%3E%3C/svg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat py-2.5 pl-3.5 pr-9 text-sm text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
      >
        <option value="">{semua}</option>
        {opsi.map((opsiItem) => {
          const nilaiOpsi = opsiItem.nilai ?? opsiItem.kunci
          const labelOpsi = opsiItem.label ?? opsiItem.nama
          return (
            <option key={nilaiOpsi} value={nilaiOpsi}>
              {labelOpsi}
            </option>
          )
        })}
      </select>
    </div>
  )
}
