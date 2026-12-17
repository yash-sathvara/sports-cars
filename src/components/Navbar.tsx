interface NavbarProps {
  onNavigateProgress?: (targetProgress: number) => void
}

const NAV_ITEMS = [
  { label: 'ABOUT', targetProgress: 0.34 },
  { label: 'FLEET', targetProgress: 0.6 },
  { label: 'PROCESS', targetProgress: 0.85 },
]

export function Navbar({ onNavigateProgress }: NavbarProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 pointer-events-none">
      <div className="mx-auto flex items-center justify-between px-6 py-5 sm:px-10 md:px-14">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigateProgress?.(0)}
          className="pointer-events-auto group flex items-start gap-0.5 text-left focus:outline-none cursor-pointer"
        >
          <span className="font-display text-sm sm:text-base font-extrabold tracking-[0.04em] text-white uppercase">
            VINTALE
          </span>
          <span className="text-[10px] font-bold leading-none text-white/90">
            °
          </span>
        </button>

        {/* Navigation Links & Contact CTA */}
        <nav className="pointer-events-auto flex items-center gap-5 sm:gap-8">
          <ul className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onNavigateProgress?.(item.targetProgress)}
                  className="text-[10px] font-semibold tracking-[0.16em] text-white/80 uppercase transition-colors hover:text-white cursor-pointer"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => onNavigateProgress?.(0.95)}
            className="inline-flex items-center gap-1.5 border-b border-white/60 pb-0.5 text-[10px] font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:border-orange-400 hover:text-orange-300 cursor-pointer"
          >
            <span>CONTACT</span>
            <span aria-hidden="true" className="text-[11px] leading-none">
              ↗
            </span>
          </button>
        </nav>
      </div>
    </header>
  )
}
