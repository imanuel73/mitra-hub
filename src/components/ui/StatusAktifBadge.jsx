// Penanda status aktif/nonaktif data master.
export default function StatusAktifBadge({ aktif }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        aktif
          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          : 'bg-slate-500/10 text-slate-700 dark:text-slate-300'
      }`}
    >
      {aktif ? 'Aktif' : 'Nonaktif'}
    </span>
  )
}
