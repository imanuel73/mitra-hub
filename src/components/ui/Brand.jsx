import { Network } from 'lucide-react'

export default function Brand({ ringkas = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-white">
        <Network className="size-5" strokeWidth={1.8} aria-hidden="true" />
      </span>
      {!ringkas && (
        <span className="leading-tight">
          <span className="block text-sm font-extrabold tracking-[0.14em] text-on-dark">
            MITRA HUB
          </span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-on-dark-muted">
            Balitbang
          </span>
        </span>
      )}
    </div>
  )
}
