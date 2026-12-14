import { useId } from 'react'

export default function KotakCentang({
  label,
  keterangan,
  wajib = false,
  dicentang = false,
  onUbah,
  disabled = false,
}) {
  const id = useId()

  return (
    <label
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface p-3 transition-colors hover:bg-surface-muted/50 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60`}
    >
      <input
        id={id}
        type="checkbox"
        checked={dicentang}
        onChange={(event) => onUbah?.(event.target.checked)}
        disabled={disabled}
        className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-line text-accent accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
          {label}
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${
              wajib
                ? 'bg-accent/10 text-accent'
                : 'bg-surface-muted text-ink-muted'
            }`}
          >
            {wajib ? 'Wajib' : 'Opsional'}
          </span>
        </span>
        {keterangan && (
          <span className="mt-0.5 block text-xs leading-relaxed text-ink-muted">
            {keterangan}
          </span>
        )}
      </span>
    </label>
  )
}
