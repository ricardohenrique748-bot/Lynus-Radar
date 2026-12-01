import { clsx } from 'clsx'

export function Logo({ compact = false, size = 'md' }: { compact?: boolean; size?: 'md' | 'lg' }) {
  const large = size === 'lg'
  return (
    <div className={clsx('flex items-center', large ? 'gap-4' : 'gap-2.5')}>
      <svg
        viewBox="0 0 32 32"
        className={clsx('shrink-0', large ? 'size-14 drop-shadow-[0_8px_24px_rgba(31,174,91,0.25)]' : 'size-8')}
        aria-hidden
      >
        <rect width="32" height="32" rx="9" fill="#121a16" />
        <circle cx="16" cy="16" r="9.5" fill="none" stroke="#1fae5b" strokeOpacity=".35" strokeWidth="1.5" />
        <path d="M16 16 L16 6.5 A9.5 9.5 0 0 1 24.6 12" fill="#1fae5b" fillOpacity=".25" />
        <circle cx="16" cy="16" r="2.6" fill="#26c96a" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <div className={clsx('font-display font-semibold text-ink', large ? 'text-3xl tracking-tight' : 'text-[15px]')}>
            Lynus Radar
          </div>
          <div className={clsx('uppercase text-ink-3', large ? 'mt-1.5 text-xs tracking-[0.22em]' : 'mt-1 text-[10px] tracking-[0.14em]')}>
            Lynus Tech
          </div>
        </div>
      )}
    </div>
  )
}
