import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/dodge';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  savedCount: number;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'showroom', label: 'Lineup' },
  { id: 'configurator', label: 'Configurator' },
  { id: 'financing', label: 'Financing' },
  { id: 'garage', label: 'Garage' },
];

export function Header({ activeView, onNavigate, savedCount }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#09090B]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1400px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('showroom')}
          className="flex items-center gap-1.5 text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E11D38] focus-visible:outline-offset-4 cursor-pointer"
          aria-label="Dodge Performance Showroom home"
        >
          <span className="font-display text-[26px] font-extrabold tracking-[0.08em] leading-none">
            DODGE
          </span>
          <svg
            width="16"
            height="18"
            viewBox="0 0 16 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path d="M5 17L9.5 1H12.5L8 17H5Z" fill="#E11D38" />
            <path d="M9.5 17L14 1H16L11.5 17H9.5Z" fill="#E11D38" />
          </svg>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const label =
              item.id === 'garage' && savedCount > 0
                ? `${item.label} (${savedCount})`
                : item.label;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1 text-sm font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E11D38] focus-visible:outline-offset-4 ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[19px] h-[2px] bg-[#E11D38]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary CTA action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect('configurator')}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            Build &amp; Price
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-white hover:bg-white/10 cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <nav
          className="md:hidden border-t border-white/10 bg-[#09090B] px-6 py-3 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const label =
              item.id === 'garage' && savedCount > 0
                ? `${item.label} (${savedCount})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left py-3 text-base font-medium border-b border-white/10 last:border-b-0 cursor-pointer ${
                  isActive ? 'text-[#E11D38]' : 'text-zinc-200'
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
