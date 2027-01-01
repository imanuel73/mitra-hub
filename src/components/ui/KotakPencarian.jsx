import { Search, X } from 'lucide-react'

export default function KotakPencarian({
  nilai = '',
  onUbah,
  placeholder = 'Cari…',
  label = 'Pencarian',
  id = 'pencarian',
  className = '',
}) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={nilai}
        onChange={(event) => onUbah?.(event.target.value)}
        placeholder={placeholder}
        className="w-full appearance-none rounded-full border border-line bg-surface py-2.5 pl-10 pr-10 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 [&::-webkit-search-cancel-button]:hidden"
      />
      {nilai && (
        <button
          type="button"
          onClick={() => onUbah?.('')}
          aria-label="Hapus pencarian"
          className="absolute right-3 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
