import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp, FileCheck2 } from 'lucide-react';
import { CREDIT_TIERS, LINEUP_SHOWCASE } from '../data/dodgeCatalog';
import type { DealerQuoteRequest, FinanceParams, SavedBuild } from '../types/dodge';
import { calculateFinance, calculateLease, formatCurrency } from '../utils/finance';

type FinanceMode = 'loan' | 'lease' | 'compare';

interface FinancingViewProps {
  params: FinanceParams;
  selectedLabel: string;
  onChangeParams: (next: FinanceParams) => void;
  onChangeLabel: (label: string) => void;
  savedBuilds: SavedBuild[];
  onSubmitQuote: (quote: DealerQuoteRequest) => void;
}

const LOAN_TERMS: (36 | 48 | 60 | 72 | 84)[] = [36, 48, 60, 72, 84];
const LEASE_TERMS: (24 | 36 | 48)[] = [24, 36, 48];
const MILEAGE_OPTIONS: (10000 | 12000 | 15000)[] = [10000, 12000, 15000];

export function FinancingView({
  params,
  selectedLabel,
  onChangeParams,
  onChangeLabel,
  savedBuilds,
  onSubmitQuote,
}: FinancingViewProps) {
  const [mode, setMode] = useState<FinanceMode>('loan');
  const [showSchedule, setShowSchedule] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedQuote, setSubmittedQuote] = useState<DealerQuoteRequest | null>(null);

  const financeCalc = useMemo(() => calculateFinance(params), [params]);
  const leaseCalc = useMemo(() => calculateLease(params), [params]);

  const termMatrix = useMemo(
    () =>
      LOAN_TERMS.map((term) => ({
        term,
        calc: calculateFinance({ ...params, termMonths: term }),
      })),
    [params]
  );

  const costTotal = Math.max(
    1,
    financeCalc.principalFinanced +
      financeCalc.totalInterest +
      financeCalc.salesTax +
      financeCalc.feesTotal
  );
  const principalPct =
    (Math.max(0, financeCalc.vehiclePrice - params.downPayment - Math.max(0, financeCalc.netTradeEquity)) /
      costTotal) *
    100;
  const taxFeesPct = ((financeCalc.salesTax + financeCalc.feesTotal) / costTotal) * 100;
  const interestPct = (financeCalc.totalInterest / costTotal) * 100;

  const handleSelectCreditTier = (tierId: string) => {
    const tier = CREDIT_TIERS.find((t) => t.id === tierId);
    if (!tier) return;
    onChangeParams({
      ...params,
      creditTierId: tier.id,
      apr: tier.apr,
      moneyFactor: tier.moneyFactor,
    });
  };

  const handleApplyDownPct = (pct: number) => {
    onChangeParams({
      ...params,
      downPayment: Math.round((params.vehiclePrice * pct) / 100),
    });
  };

  const handleImportModel = (price: number, label: string) => {
    onChangeLabel(label);
    onChangeParams({
      ...params,
      vehiclePrice: price,
      downPayment: Math.round(price * 0.15),
    });
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      setFormError('Enter your full name to request a financing quote.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Enter a valid email address.');
      return;
    }
    if (!/^\d{5}$/.test(zipCode.trim())) {
      setFormError('Enter a valid 5-digit ZIP code.');
      return;
    }
    if (phone.trim().length < 7) {
      setFormError('Enter a valid contact phone number.');
      return;
    }

    setFormError('');
    const pref = mode === 'lease' ? 'Lease' : mode === 'compare' ? 'Cash' : 'Finance';
    const quote: DealerQuoteRequest = {
      id: `DG-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      zipCode: zipCode.trim(),
      preference: pref,
      buildSummary: selectedLabel,
      vehiclePrice: params.vehiclePrice,
      estimatedMonthly:
        mode === 'lease'
          ? Math.round(leaseCalc.monthlyPayment)
          : Math.round(financeCalc.monthlyPayment),
    };
    onSubmitQuote(quote);
    setSubmittedQuote(quote);
    setFullName('');
    setEmail('');
    setPhone('');
    setZipCode('');
  };

  return (
    <div className="bg-[#09090B] text-white min-h-[calc(100vh-64px)]">
      {/* Header & Mode Switcher */}
      <section className="border-b border-white/10 bg-[#121215]">
        <div className="max-w-[1400px] mx-auto px-6 py-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[#E11D38]">Payment &amp; Trade-In Planner</p>
            <h1 className="mt-1 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-none">
              Financing Calculator
            </h1>
            <p className="mt-2 text-sm sm:text-base text-zinc-400">
              Currently modeling:{' '}
              <span className="font-semibold text-white">{selectedLabel}</span> (
              <span className="font-mono tabular-nums text-white">
                {formatCurrency(params.vehiclePrice)}
              </span>
              )
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-black/50 border border-white/10 self-start lg:self-end"
            role="tablist"
            aria-label="Financing mode"
          >
            {[
              { id: 'loan' as const, label: 'Loan (APR)' },
              { id: 'lease' as const, label: 'Lease Estimate' },
              { id: 'compare' as const, label: 'Cash vs. Loan' },
            ].map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#E11D38] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Inputs Column */}
        <div className="lg:col-span-7 space-y-8">
          {/* Quick Load Model or Saved Build */}
          <div className="border border-white/10 bg-[#121215] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-white">Import Vehicle Price</h2>
            <div className="flex flex-wrap gap-2">
              {savedBuilds.map((build) => (
                <button
                  key={build.id}
                  type="button"
                  onClick={() =>
                    handleImportModel(build.totalMsrp, `${build.nickname} (${build.trimName})`)
                  }
                  className="px-3.5 py-2 text-xs font-medium border border-white/25 text-white hover:border-[#E11D38] hover:text-[#E11D38] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {build.nickname} ·{' '}
                  <span className="font-mono tabular-nums">{formatCurrency(build.totalMsrp)}</span>
                </button>
              ))}
              {LINEUP_SHOWCASE.slice(0, 4).map((car) => (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => handleImportModel(car.msrp, car.name)}
                  className="px-3.5 py-2 text-xs font-medium border border-white/10 bg-[#09090B] text-zinc-300 hover:border-white/40 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                >
                  {car.name}
                </button>
              ))}
            </div>
          </div>

          {/* Core Vehicle & Trade-In Inputs */}
          <div className="border border-white/10 bg-[#121215] p-6 space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">
              Vehicle Price &amp; Trade-In Equity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="fin-price"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Vehicle Price ($)
                </label>
                <input
                  id="fin-price"
                  type="number"
                  min={10000}
                  max={500000}
                  step={500}
                  value={params.vehiclePrice}
                  onChange={(e) => {
                    onChangeParams({
                      ...params,
                      vehiclePrice: Math.max(0, Number(e.target.value) || 0),
                    });
                    onChangeLabel('Custom Vehicle Price');
                  }}
                  className="w-full px-3.5 py-2.5 font-mono text-sm tabular-nums bg-[#09090B] border border-white/20 text-white focus:outline-none focus:border-[#E11D38]"
                />
              </div>

              <div>
                <label
                  htmlFor="fin-tax"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Sales Tax Rate (%)
                </label>
                <input
                  id="fin-tax"
                  type="number"
                  min={0}
                  max={14}
                  step={0.1}
                  value={params.salesTaxRate}
                  onChange={(e) =>
                    onChangeParams({
                      ...params,
                      salesTaxRate: Math.min(14, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full px-3.5 py-2.5 font-mono text-sm tabular-nums bg-[#09090B] border border-white/20 text-white focus:outline-none focus:border-[#E11D38]"
                />
              </div>

              <div>
                <label
                  htmlFor="fin-trade-value"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Trade-In Value ($)
                </label>
                <input
                  id="fin-trade-value"
                  type="number"
                  min={0}
                  max={250000}
                  step={500}
                  value={params.tradeInValue}
                  onChange={(e) =>
                    onChangeParams({
                      ...params,
                      tradeInValue: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3.5 py-2.5 font-mono text-sm tabular-nums bg-[#09090B] border border-white/20 text-white focus:outline-none focus:border-[#E11D38]"
                />
              </div>

              <div>
                <label
                  htmlFor="fin-trade-payoff"
                  className="block text-xs font-medium text-zinc-400 mb-1.5"
                >
                  Remaining Trade-In Payoff ($)
                </label>
                <input
                  id="fin-trade-payoff"
                  type="number"
                  min={0}
                  max={250000}
                  step={500}
                  value={params.tradeInPayoff}
                  onChange={(e) =>
                    onChangeParams({
                      ...params,
                      tradeInPayoff: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                  className="w-full px-3.5 py-2.5 font-mono text-sm tabular-nums bg-[#09090B] border border-white/20 text-white focus:outline-none focus:border-[#E11D38]"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-zinc-400">Calculated Net Trade-In Equity</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  financeCalc.netTradeEquity < 0 ? 'text-[#E11D38]' : 'text-white'
                }`}
              >
                {financeCalc.netTradeEquity >= 0 ? '' : '-'}
                {formatCurrency(Math.abs(financeCalc.netTradeEquity))}
                {financeCalc.netTradeEquity < 0 ? ' (negative equity rolled in)' : ''}
              </span>
            </div>
          </div>

          {/* Credit Tier & Loan / Lease Specific Controls */}
          <div className="border border-white/10 bg-[#121215] p-6 space-y-6">
            <h2 className="font-display text-2xl font-bold text-white">
              {mode === 'lease' ? 'Credit & Lease Terms' : 'Credit Tier & Loan Terms'}
            </h2>

            <div>
              <p className="text-xs font-medium text-zinc-400 mb-2">Estimated Credit Score Tier</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CREDIT_TIERS.map((tier) => {
                  const active = params.creditTierId === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => handleSelectCreditTier(tier.id)}
                      className={`p-3 border text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#E11D38] bg-[#E11D38] text-white'
                          : 'border-white/10 bg-[#09090B] text-white hover:border-white/30'
                      }`}
                    >
                      <p className="text-xs font-semibold">{tier.label}</p>
                      <p
                        className={`font-mono text-[11px] tabular-nums mt-0.5 ${
                          active ? 'text-white/90' : 'text-zinc-400'
                        }`}
                      >
                        {tier.range} · {tier.apr}%
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {mode === 'lease' ? (
              <div className="space-y-6 pt-2">
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <label htmlFor="lease-cash" className="font-medium text-zinc-400">
                      Cash Down at Signing
                    </label>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {formatCurrency(params.leaseDueAtSigningCash)}
                    </span>
                  </div>
                  <input
                    id="lease-cash"
                    type="range"
                    min={0}
                    max={25000}
                    step={500}
                    value={params.leaseDueAtSigningCash}
                    onChange={(e) =>
                      onChangeParams({ ...params, leaseDueAtSigningCash: Number(e.target.value) })
                    }
                    className="dodge-slider"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs font-medium text-zinc-400 mb-2">Lease Term (Months)</p>
                    <div className="flex gap-1 p-1 bg-black/50 border border-white/10">
                      {LEASE_TERMS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => onChangeParams({ ...params, leaseTermMonths: term })}
                          className={`flex-1 py-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                            params.leaseTermMonths === term
                              ? 'bg-[#E11D38] text-white'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {term} mo
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-zinc-400 mb-2">Annual Mileage</p>
                    <div className="flex gap-1 p-1 bg-black/50 border border-white/10">
                      {MILEAGE_OPTIONS.map((mi) => (
                        <button
                          key={mi}
                          type="button"
                          onClick={() => onChangeParams({ ...params, annualMiles: mi })}
                          className={`flex-1 py-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                            params.annualMiles === mi
                              ? 'bg-[#E11D38] text-white'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {mi / 1000}k/yr
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <label htmlFor="lease-res" className="font-medium text-zinc-400">
                      Base 36-Month Residual Value (%)
                    </label>
                    <span className="font-mono font-semibold text-white tabular-nums">
                      {params.residualPct}%
                    </span>
                  </div>
                  <input
                    id="lease-res"
                    type="range"
                    min={42}
                    max={70}
                    step={1}
                    value={params.residualPct}
                    onChange={(e) =>
                      onChangeParams({ ...params, residualPct: Number(e.target.value) })
                    }
                    className="dodge-slider"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-6 pt-2">
                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <label htmlFor="fin-down" className="text-xs font-medium text-zinc-400">
                      Down Payment (
                      {params.vehiclePrice > 0
                        ? Math.round((params.downPayment / params.vehiclePrice) * 100)
                        : 0}
                      %)
                    </label>
                    <span className="font-mono text-sm font-semibold text-white tabular-nums">
                      {formatCurrency(params.downPayment)}
                    </span>
                  </div>
                  <input
                    id="fin-down"
                    type="range"
                    min={0}
                    max={Math.max(10000, Math.round(params.vehiclePrice * 0.6))}
                    step={500}
                    value={Math.min(params.downPayment, Math.round(params.vehiclePrice * 0.6))}
                    onChange={(e) =>
                      onChangeParams({ ...params, downPayment: Number(e.target.value) })
                    }
                    className="dodge-slider"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[10, 15, 20, 25].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => handleApplyDownPct(pct)}
                        className="px-3 py-1 text-xs font-mono border border-white/15 bg-[#09090B] hover:border-white/40 text-zinc-300 cursor-pointer"
                      >
                        {pct}% down
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-zinc-400 mb-2">Loan Term (Months)</p>
                  <div className="grid grid-cols-5 gap-1 p-1 bg-black/50 border border-white/10">
                    {LOAN_TERMS.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => onChangeParams({ ...params, termMonths: term })}
                        className={`py-2.5 font-mono text-xs sm:text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                          params.termMonths === term
                            ? 'bg-[#E11D38] text-white'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-2">
                    <label htmlFor="fin-apr" className="text-xs font-medium text-zinc-400">
                      Annual Percentage Rate (APR)
                    </label>
                    <span className="font-mono text-sm font-semibold text-white tabular-nums">
                      {params.apr.toFixed(2)}%
                    </span>
                  </div>
                  <input
                    id="fin-apr"
                    type="range"
                    min={0}
                    max={18}
                    step={0.1}
                    value={params.apr}
                    onChange={(e) => onChangeParams({ ...params, apr: Number(e.target.value) })}
                    className="dodge-slider"
                  />
                </div>
              </div>
            )}
          </div>

          {mode !== 'lease' && (
            <div className="border border-white/10 bg-[#121215] p-6">
              <h2 className="font-display text-2xl font-bold text-white">Term Comparison Matrix</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Select any row to switch your loan term immediately.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 text-xs font-medium text-zinc-400">
                      <th className="py-2.5 pr-3">Term</th>
                      <th className="py-2.5 px-3 text-right">Monthly Payment</th>
                      <th className="py-2.5 px-3 text-right">Total Interest</th>
                      <th className="py-2.5 pl-3 text-right">Total Loan Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {termMatrix.map(({ term, calc }) => {
                      const active = term === params.termMonths;
                      return (
                        <tr
                          key={term}
                          onClick={() => onChangeParams({ ...params, termMonths: term })}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#1A1A1F] font-semibold' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <td className="py-3 pr-3 font-mono tabular-nums text-white">
                            {term} months{active ? ' (Selected)' : ''}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-white">
                            {formatCurrency(calc.monthlyPayment)}/mo
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-zinc-400">
                            {formatCurrency(calc.totalInterest)}
                          </td>
                          <td className="py-3 pl-3 text-right font-mono tabular-nums text-white">
                            {formatCurrency(calc.totalLoanCost)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {mode !== 'lease' && (
            <div className="border border-white/10 bg-[#121215]">
              <button
                type="button"
                onClick={() => setShowSchedule((prev) => !prev)}
                className="w-full px-6 py-4 flex items-center justify-between text-left cursor-pointer hover:bg-white/[0.03] transition-colors"
                aria-expanded={showSchedule}
              >
                <span className="font-display text-xl font-bold text-white">
                  Yearly Amortization Schedule
                </span>
                {showSchedule ? (
                  <ChevronUp className="w-5 h-5 text-zinc-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-zinc-400" />
                )}
              </button>
              {showSchedule && (
                <div className="px-6 pb-6 border-t border-white/10 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm mt-3">
                    <thead>
                      <tr className="border-b border-white/10 text-xs font-medium text-zinc-400">
                        <th className="py-2.5 pr-3">Year</th>
                        <th className="py-2.5 px-3 text-right">Principal Paid</th>
                        <th className="py-2.5 px-3 text-right">Interest Paid</th>
                        <th className="py-2.5 pl-3 text-right">Ending Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {financeCalc.amortizationByYear.map((row) => (
                        <tr key={row.year}>
                          <td className="py-2.5 pr-3 font-mono tabular-nums text-white">
                            Year {row.year}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white">
                            {formatCurrency(row.principalPaid)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums text-zinc-400">
                            {formatCurrency(row.interestPaid)}
                          </td>
                          <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-white">
                            {formatCurrency(row.endingBalance)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Summary & Dealer Quote Request */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="border border-[#E11D38]/60 bg-[#121215] srt-grid-bg text-white p-7 space-y-6">
            <div>
              <p className="text-xs text-zinc-400">
                {mode === 'lease'
                  ? `Estimated Monthly Lease (${params.leaseTermMonths} mo · ${params.annualMiles / 1000}k mi/yr)`
                  : mode === 'compare'
                    ? 'Cash Out-the-Door vs. Financed Total'
                    : `Estimated Monthly Payment (${params.termMonths} mo · ${params.apr.toFixed(2)}% APR)`}
              </p>

              {mode === 'lease' ? (
                <p className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums mt-2">
                  {formatCurrency(leaseCalc.monthlyPayment)}
                  <span className="text-lg font-normal text-zinc-400">/mo</span>
                </p>
              ) : mode === 'compare' ? (
                <div className="mt-3 grid grid-cols-2 gap-4 pt-3 border-t border-white/15">
                  <div>
                    <p className="text-xs text-zinc-400">Pay Cash Today</p>
                    <p className="font-mono text-2xl font-semibold tabular-nums mt-0.5">
                      {formatCurrency(financeCalc.totalCashOutTheDoor)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-zinc-400">Total w/ Loan</p>
                    <p className="font-mono text-2xl font-semibold text-[#E11D38] tabular-nums mt-0.5">
                      {formatCurrency(financeCalc.totalLoanCost)}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums mt-2">
                  {formatCurrency(financeCalc.monthlyPayment)}
                  <span className="text-lg font-normal text-zinc-400">/mo</span>
                </p>
              )}
            </div>

            {mode === 'lease' ? (
              <dl className="space-y-3 pt-4 border-t border-white/15 text-sm">
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Due at Signing</dt>
                  <dd className="font-mono font-semibold tabular-nums">
                    {formatCurrency(leaseCalc.dueAtSigning)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Adjusted Cap Cost</dt>
                  <dd className="font-mono tabular-nums">
                    {formatCurrency(leaseCalc.adjustedCapCost)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Residual Value</dt>
                  <dd className="font-mono tabular-nums">
                    {formatCurrency(leaseCalc.residualValue)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Monthly Depreciation</dt>
                  <dd className="font-mono tabular-nums">
                    {formatCurrency(leaseCalc.monthlyDepreciation)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Monthly Rent Charge</dt>
                  <dd className="font-mono tabular-nums">
                    {formatCurrency(leaseCalc.monthlyRentCharge)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-400">Est. Monthly Tax</dt>
                  <dd className="font-mono tabular-nums">{formatCurrency(leaseCalc.monthlyTax)}</dd>
                </div>
              </dl>
            ) : (
              <>
                <div className="space-y-2.5 pt-4 border-t border-white/15">
                  <div className="w-full h-3 flex overflow-hidden bg-black/70" aria-hidden="true">
                    <div
                      className="h-full bg-white"
                      style={{ width: `${Math.max(2, principalPct)}%` }}
                    />
                    <div
                      className="h-full bg-zinc-500"
                      style={{ width: `${Math.max(1, taxFeesPct)}%` }}
                    />
                    <div
                      className="h-full bg-[#E11D38]"
                      style={{ width: `${Math.max(1, interestPct)}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <p className="text-zinc-400">Principal</p>
                      <p className="font-mono tabular-nums text-white mt-0.5">
                        {formatCurrency(financeCalc.principalFinanced)}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Tax &amp; Fees</p>
                      <p className="font-mono tabular-nums text-zinc-200 mt-0.5">
                        {formatCurrency(financeCalc.salesTax + financeCalc.feesTotal)}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-400">Interest</p>
                      <p className="font-mono tabular-nums text-[#F87171] mt-0.5">
                        {formatCurrency(financeCalc.totalInterest)}
                      </p>
                    </div>
                  </div>
                </div>

                <dl className="space-y-2.5 pt-4 border-t border-white/15 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Vehicle Price</dt>
                    <dd className="font-mono tabular-nums">
                      {formatCurrency(financeCalc.vehiclePrice)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Sales Tax ({params.salesTaxRate}%)</dt>
                    <dd className="font-mono tabular-nums">
                      {formatCurrency(financeCalc.salesTax)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Destination &amp; Title Fees</dt>
                    <dd className="font-mono tabular-nums">
                      {formatCurrency(financeCalc.feesTotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-zinc-400">Down Payment &amp; Equity</dt>
                    <dd className="font-mono tabular-nums">
                      −{formatCurrency(params.downPayment + financeCalc.netTradeEquity)}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-2.5 border-t border-white/15 font-semibold">
                    <dt>Total Interest Over Loan</dt>
                    <dd className="font-mono tabular-nums text-[#F87171]">
                      {formatCurrency(financeCalc.totalInterest)}
                    </dd>
                  </div>
                </dl>
              </>
            )}
          </div>

          <div className="border border-white/10 bg-[#121215] p-6">
            <h2 className="font-display text-2xl font-bold text-white">Request Financing Quote</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Lock this estimate locally and save a reference sheet for your preferred dealer.
            </p>

            {submittedQuote ? (
              <div className="mt-5 p-5 bg-[#09090B] border border-white/15 space-y-3">
                <div className="flex items-center gap-2 text-white">
                  <FileCheck2 className="w-5 h-5 text-[#E11D38]" />
                  <p className="font-semibold text-sm">
                    Quote Request Saved — {submittedQuote.id}
                  </p>
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Prepared for <strong>{submittedQuote.fullName}</strong> ({submittedQuote.zipCode})
                  for <strong>{submittedQuote.buildSummary}</strong> at an estimated{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatCurrency(submittedQuote.estimatedMonthly)}/mo
                  </span>
                  . View all saved quotes in your Garage tab.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedQuote(null)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E11D38] hover:underline cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Submit Another Quote
                </button>
              </div>
            ) : (
              <form onSubmit={handleQuoteSubmit} className="mt-5 space-y-4" noValidate>
                <div>
                  <label htmlFor="q-name" className="block text-xs font-medium text-zinc-400 mb-1">
                    Full Name
                  </label>
                  <input
                    id="q-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jordan Alvarez"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/20 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E11D38]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="q-email"
                      className="block text-xs font-medium text-zinc-400 mb-1"
                    >
                      Email
                    </label>
                    <input
                      id="q-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jordan@example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/20 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E11D38]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="q-phone"
                      className="block text-xs font-medium text-zinc-400 mb-1"
                    >
                      Phone
                    </label>
                    <input
                      id="q-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(313) 555-0194"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/20 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E11D38]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="q-zip" className="block text-xs font-medium text-zinc-400 mb-1">
                    ZIP Code
                  </label>
                  <input
                    id="q-zip"
                    type="text"
                    inputMode="numeric"
                    maxLength={5}
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="48201"
                    className="w-full px-3.5 py-2.5 font-mono text-sm tabular-nums bg-[#09090B] border border-white/20 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E11D38]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#F87171]" role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors cursor-pointer"
                >
                  Save Dealer Quote Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
