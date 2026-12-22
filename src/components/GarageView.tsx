import { ArrowRight, Calculator, Trash2 } from 'lucide-react';
import type { DealerQuoteRequest, SavedBuild } from '../types/dodge';
import { formatCurrency, formatNumber } from '../utils/finance';

interface GarageViewProps {
  savedBuilds: SavedBuild[];
  quotes: DealerQuoteRequest[];
  onEditBuild: (build: SavedBuild) => void;
  onFinanceBuild: (build: SavedBuild) => void;
  onDeleteBuild: (buildId: string) => void;
  onDeleteQuote: (quoteId: string) => void;
  onOpenConfigurator: () => void;
}

export function GarageView({
  savedBuilds,
  quotes,
  onEditBuild,
  onFinanceBuild,
  onDeleteBuild,
  onDeleteQuote,
  onOpenConfigurator,
}: GarageViewProps) {
  return (
    <div className="bg-[#09090B] text-white min-h-[calc(100vh-64px)]">
      <section className="border-b border-white/10 bg-[#121215]">
        <div className="max-w-[1400px] mx-auto px-6 py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#E11D38]">Saved Builds &amp; Estimates</p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-none">
              My Garage
            </h1>
            <p className="mt-2 text-sm sm:text-base text-zinc-400">
              {savedBuilds.length} saved {savedBuilds.length === 1 ? 'build' : 'builds'} ·{' '}
              {quotes.length} quote {quotes.length === 1 ? 'request' : 'requests'} stored in this
              browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenConfigurator}
            className="self-start sm:self-end inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            New Configuration
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-6 py-10 space-y-14">
        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white pb-4 border-b border-white/10">
            Saved Configurations
          </h2>

          {savedBuilds.length === 0 ? (
            <div className="py-16 text-center border-b border-white/10">
              <p className="text-base font-medium text-white">No custom builds saved yet.</p>
              <p className="mt-1 text-sm text-zinc-400">
                Customize a Challenger, Charger, Viper, or Durango SRT to compare specs side by
                side.
              </p>
              <button
                type="button"
                onClick={onOpenConfigurator}
                className="mt-6 px-6 py-3 text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors cursor-pointer"
              >
                Open Configurator
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {savedBuilds.map((build) => (
                <article
                  key={build.id}
                  className="border border-white/10 bg-[#121215] flex flex-col"
                >
                  <div className="bg-[#F4F4F5] aspect-[16/9] p-3 flex items-center justify-center">
                    <img
                      src={build.image}
                      alt={`${build.nickname} — ${build.trimName}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div>
                      <p className="text-xs text-zinc-400">
                        {build.familyName} · {build.paintName}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-white leading-tight">
                        {build.nickname}
                      </h3>
                      <p className="text-xs text-zinc-300 mt-1">{build.trimName}</p>
                      <p className="mt-3 font-mono text-xs text-zinc-300 tabular-nums">
                        {formatNumber(build.horsepower)} hp · {build.zeroToSixty.toFixed(2)} s 0–60
                        · {formatNumber(build.curbWeight)} lb
                      </p>
                      <p className="mt-2 text-xs text-zinc-400">
                        {build.wheelName} · {build.interiorName}
                      </p>
                      {build.packageNames.length > 0 && (
                        <p className="mt-1.5 text-xs text-zinc-400">
                          Packages: {build.packageNames.join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/10 space-y-4">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <p className="text-xs text-zinc-400">Configured MSRP</p>
                          <p className="font-mono text-xl font-semibold text-white tabular-nums">
                            {formatCurrency(build.totalMsrp)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-zinc-400">Est. Finance</p>
                          <p className="font-mono text-sm font-semibold text-[#E11D38] tabular-nums">
                            {formatCurrency(build.estMonthly)}/mo
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onEditBuild(build)}
                          className="flex-1 py-2.5 px-3 text-xs font-semibold text-white border border-white/25 hover:border-white transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Edit Build
                        </button>
                        <button
                          type="button"
                          onClick={() => onFinanceBuild(build)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          Finance
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBuild(build.id)}
                          className="w-10 h-10 inline-flex items-center justify-center text-zinc-400 hover:text-[#E11D38] border border-white/15 hover:border-[#E11D38] transition-colors shrink-0 cursor-pointer"
                          aria-label={`Remove ${build.nickname} from garage`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {savedBuilds.length >= 2 && (
          <section>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white pb-4 border-b border-white/10">
              Side-by-Side Comparison
            </h2>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[700px] text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs font-medium text-zinc-400">
                    <th className="py-3.5 pr-4">Specification</th>
                    {savedBuilds.map((build) => (
                      <th key={build.id} className="py-3.5 px-4 text-white font-semibold">
                        {build.nickname}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">Model &amp; Trim</td>
                    {savedBuilds.map((b) => (
                      <td key={b.id} className="py-3 px-4 font-medium text-white">
                        {b.familyName} {b.trimName}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">Exterior Paint</td>
                    {savedBuilds.map((b) => (
                      <td key={b.id} className="py-3 px-4 text-zinc-200">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white/25 shrink-0"
                            style={{ backgroundColor: b.paintHex }}
                            aria-hidden="true"
                          />
                          {b.paintName}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">Horsepower</td>
                    {savedBuilds.map((b) => (
                      <td key={b.id} className="py-3 px-4 font-mono tabular-nums font-semibold">
                        {formatNumber(b.horsepower)} hp
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">0–60 mph</td>
                    {savedBuilds.map((b) => (
                      <td key={b.id} className="py-3 px-4 font-mono tabular-nums">
                        {b.zeroToSixty.toFixed(2)} s
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">Curb Weight</td>
                    {savedBuilds.map((b) => (
                      <td key={b.id} className="py-3 px-4 font-mono tabular-nums">
                        {formatNumber(b.curbWeight)} lb
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">Total MSRP</td>
                    {savedBuilds.map((b) => (
                      <td key={b.id} className="py-3 px-4 font-mono tabular-nums font-semibold">
                        {formatCurrency(b.totalMsrp)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 text-zinc-400">Est. Monthly (72 mo)</td>
                    {savedBuilds.map((b) => (
                      <td
                        key={b.id}
                        className="py-3 px-4 font-mono tabular-nums font-semibold text-[#E11D38]"
                      >
                        {formatCurrency(b.estMonthly)}/mo
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white pb-4 border-b border-white/10">
            Saved Financing Quotes
          </h2>

          {quotes.length === 0 ? (
            <p className="py-8 text-sm text-zinc-400">
              No financing quotes submitted yet. Use the Financing tab to save a dealer quote
              reference sheet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-white/10 border-b border-white/10">
              {quotes.map((quote) => (
                <div
                  key={quote.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-mono text-zinc-400 tabular-nums">
                      {quote.id} · {quote.preference} · {quote.zipCode}
                    </p>
                    <p className="text-base font-semibold text-white mt-0.5">
                      {quote.buildSummary}
                    </p>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {quote.fullName} · {quote.email} · {quote.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-6 shrink-0">
                    <div className="sm:text-right">
                      <p className="font-mono text-lg font-semibold text-white tabular-nums">
                        {formatCurrency(quote.estimatedMonthly)}/mo
                      </p>
                      <p className="font-mono text-xs text-zinc-400 tabular-nums">
                        {formatCurrency(quote.vehiclePrice)} MSRP
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteQuote(quote.id)}
                      className="w-9 h-9 inline-flex items-center justify-center text-zinc-400 hover:text-[#E11D38] transition-colors cursor-pointer"
                      aria-label={`Remove quote ${quote.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
