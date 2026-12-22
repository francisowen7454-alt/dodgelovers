import type { AppView } from '../types/dodge';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#111113] text-zinc-300 border-t border-zinc-800">
      <div className="max-w-[1360px] mx-auto px-6 py-12 flex flex-col md:flex-row md:items-start justify-between gap-10">
        <div className="max-w-md space-y-3">
          <div className="flex items-center gap-1.5 text-white">
            <span className="font-display text-2xl font-extrabold tracking-[0.06em] leading-none">
              DODGE
            </span>
            <svg width="15" height="17" viewBox="0 0 16 18" fill="none" aria-hidden="true">
              <path d="M5 17L9.5 1H12.5L8 17H5Z" fill="#C8102E" />
              <path d="M9.5 17L14 1H16L11.5 17H9.5Z" fill="#C8102E" />
            </svg>
          </div>
          <p className="text-xs leading-relaxed text-zinc-400">
            Pricing, APR tiers, residual values, sales tax, and monthly payments shown here are
            informational estimates. Actual dealer pricing, collector market values, and financing
            terms vary by lender, location, and vehicle availability.
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm" aria-label="Footer navigation">
          <button
            type="button"
            onClick={() => onNavigate('showroom')}
            className="text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            Lineup
          </button>
          <button
            type="button"
            onClick={() => onNavigate('configurator')}
            className="text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            Configurator
          </button>
          <button
            type="button"
            onClick={() => onNavigate('financing')}
            className="text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            Financing
          </button>
          <button
            type="button"
            onClick={() => onNavigate('garage')}
            className="text-zinc-300 hover:text-white transition-colors cursor-pointer"
          >
            Garage
          </button>
        </nav>
      </div>

      <div className="border-t border-zinc-800/80">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} Dodge Performance Showroom</p>
          <p>Detroit Performance Heritage · Informational Build &amp; Finance Tool</p>
        </div>
      </div>
    </footer>
  );
}
