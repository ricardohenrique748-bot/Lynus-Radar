export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#121a16" />
        <circle cx="16" cy="16" r="9.5" fill="none" stroke="#1fae5b" strokeOpacity=".35" strokeWidth="1.5" />
        <path d="M16 16 L16 6.5 A9.5 9.5 0 0 1 24.6 12" fill="#1fae5b" fillOpacity=".25" />
        <circle cx="16" cy="16" r="2.6" fill="#26c96a" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <div className="font-display text-[15px] font-semibold text-ink">Lynus Radar</div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.14em] text-ink-3">Lynus Tech</div>
        </div>
      )}
    </div>
  )
}
