import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Check, RotateCcw } from 'lucide-react';
import { VEHICLE_FAMILIES } from '../data/dodgeCatalog';
import type { SavedBuild, VehicleFamily } from '../types/dodge';
import { formatCurrency, formatNumber, quickMonthlyEstimate } from '../utils/finance';
import { Vehicle360Viewer } from './Vehicle360Viewer';
import { CALIPER_COLORS, WHEEL_FINISHES, WheelGraphic } from './WheelPreviewer';

export interface ActiveConfigState {
  familyId: VehicleFamily;
  trimId: string;
  paintId: string;
  wheelId: string;
  interiorId: string;
  packageIds: string[];
}

interface ConfiguratorViewProps {
  config: ActiveConfigState;
  onChangeConfig: (next: ActiveConfigState) => void;
  onSaveBuild: (build: SavedBuild) => void;
  onFinanceBuild: (vehiclePrice: number, label: string) => void;
}

export function ConfiguratorView({
  config,
  onChangeConfig,
  onSaveBuild,
  onFinanceBuild,
}: ConfiguratorViewProps) {
  const [nickname, setNickname] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [wheelFinishId, setWheelFinishId] = useState('factory');
  const [caliperId, setCaliperId] = useState('crimson');

  const family =
    VEHICLE_FAMILIES.find((f) => f.id === config.familyId) ?? VEHICLE_FAMILIES[0];
  const trim = family.trims.find((t) => t.id === config.trimId) ?? family.trims[0];
  const paint = family.paints.find((p) => p.id === config.paintId) ?? family.paints[0];
  const wheel = family.wheels.find((w) => w.id === config.wheelId) ?? family.wheels[0];
  const interior =
    family.interiors.find((i) => i.id === config.interiorId) ?? family.interiors[0];

  const selectedPackages = useMemo(
    () => family.packages.filter((pkg) => config.packageIds.includes(pkg.id)),
    [family.packages, config.packageIds]
  );

  const totals = useMemo(() => {
    const packagesPrice = selectedPackages.reduce((sum, p) => sum + p.price, 0);
    const hpDelta = selectedPackages.reduce((sum, p) => sum + (p.hpDelta ?? 0), 0);
    const weightDelta =
      wheel.weightDelta +
      selectedPackages.reduce((sum, p) => sum + (p.weightDelta ?? 0), 0);
    const z60Delta = selectedPackages.reduce((sum, p) => sum + (p.zeroToSixtyDelta ?? 0), 0);

    const totalMsrp = trim.baseMsrp + paint.price + wheel.price + interior.price + packagesPrice;
    const horsepower = trim.horsepower + hpDelta;
    const curbWeight = trim.curbWeight + weightDelta;
    const zeroToSixty = Math.max(1.5, Number((trim.zeroToSixty + z60Delta).toFixed(2)));
    const estMonthly = quickMonthlyEstimate(totalMsrp);

    return {
      totalMsrp,
      horsepower,
      hpDelta,
      curbWeight,
      weightDelta,
      zeroToSixty,
      z60Delta,
      estMonthly,
    };
  }, [trim, paint, wheel, interior, selectedPackages]);

  const handleSelectFamily = (familyId: VehicleFamily) => {
    const target = VEHICLE_FAMILIES.find((f) => f.id === familyId);
    if (!target) return;
    onChangeConfig({
      familyId: target.id,
      trimId: target.trims[0].id,
      paintId: target.paints[0].id,
      wheelId: target.wheels[0].id,
      interiorId: target.interiors[0].id,
      packageIds: [],
    });
    setJustSaved(false);
  };

  const handleTogglePackage = (packageId: string) => {
    const exists = config.packageIds.includes(packageId);
    const nextIds = exists
      ? config.packageIds.filter((id) => id !== packageId)
      : [...config.packageIds, packageId];
    onChangeConfig({ ...config, packageIds: nextIds });
    setJustSaved(false);
  };

  const handleReset = () => {
    onChangeConfig({
      familyId: family.id,
      trimId: trim.id,
      paintId: family.paints[0].id,
      wheelId: family.wheels[0].id,
      interiorId: family.interiors[0].id,
      packageIds: [],
    });
    setNickname('');
    setWheelFinishId('factory');
    setCaliperId('crimson');
    setJustSaved(false);
  };

  const handleSave = () => {
    const buildLabel = nickname.trim() || `${family.shortName} ${trim.name.split(' ')[0]}`;
    const newBuild: SavedBuild = {
      id: `build-${Date.now()}`,
      createdAt: new Date().toISOString(),
      nickname: buildLabel,
      familyId: family.id,
      familyName: family.name,
      trimId: trim.id,
      trimName: trim.name,
      paintId: paint.id,
      paintName: paint.name,
      paintHex: paint.hex,
      wheelId: wheel.id,
      wheelName:
        wheelFinishId === 'factory'
          ? wheel.name
          : `${wheel.name} (${WHEEL_FINISHES.find((f) => f.id === wheelFinishId)?.label ?? 'Custom'})`,
      interiorId: interior.id,
      interiorName: interior.name,
      packageIds: selectedPackages.map((p) => p.id),
      packageNames: selectedPackages.map((p) => p.name),
      image: paint.image,
      engine: trim.engine,
      horsepower: totals.horsepower,
      torque: trim.torque,
      zeroToSixty: totals.zeroToSixty,
      quarterMile: trim.quarterMile,
      curbWeight: totals.curbWeight,
      totalMsrp: totals.totalMsrp,
      estMonthly: totals.estMonthly,
    };
    onSaveBuild(newBuild);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2600);
  };

  return (
    <div className="bg-[#09090B] text-white min-h-[calc(100vh-64px)]">
      {/* Sub-header Model Switcher Bar */}
      <div className="border-b border-white/10 bg-[#121215]">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-black/50 border border-white/10">
            {VEHICLE_FAMILIES.map((f) => {
              const active = f.id === family.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => handleSelectFamily(f.id)}
                  className={`px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#E11D38] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {f.shortName}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Options
          </button>
        </div>
      </div>

      {/* Main Split Configurator Workspace */}
      <div className="max-w-[1400px] mx-auto px-6 py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Sticky Studio Stage */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-6">
          <div className="border border-white/15 bg-[#121215] overflow-hidden">
            <div className="px-6 py-5 flex items-start justify-between gap-4 border-b border-white/10">
              <div>
                <p className="text-xs font-medium text-[#E11D38]">
                  {family.year} · {trim.engine}
                </p>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none">
                  {family.name} {trim.name}
                </h1>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-zinc-400">Exterior Paint</p>
                <p className="text-sm font-semibold text-white mt-0.5">{paint.name}</p>
              </div>
            </div>

            {/* Interactive 360-Degree Turntable, Wheel Close-Up & Color Gallery */}
            <Vehicle360Viewer
              vehicleName={`${family.name} ${trim.name}`}
              paint={paint}
              allPaints={family.paints}
              wheel={wheel}
              wheelFinishId={wheelFinishId}
              caliperId={caliperId}
              onSelectPaint={(paintId) => {
                onChangeConfig({ ...config, paintId });
                setJustSaved(false);
              }}
              onChangeWheelFinish={(id) => {
                setWheelFinishId(id);
                setJustSaved(false);
              }}
              onChangeCaliper={(id) => {
                setCaliperId(id);
                setJustSaved(false);
              }}
            />

            {/* Spec readout row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/10 bg-[#121215] divide-y sm:divide-y-0 sm:divide-x divide-white/10">
              <div className="p-4 sm:p-5">
                <p className="text-xs text-zinc-400">Output</p>
                <p className="font-mono text-xl font-semibold text-white tabular-nums mt-0.5">
                  {formatNumber(totals.horsepower)} hp
                </p>
                {totals.hpDelta !== 0 && (
                  <p className="font-mono text-[11px] text-[#E11D38] tabular-nums">
                    +{totals.hpDelta} hp upgrade
                  </p>
                )}
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-zinc-400">0–60 mph</p>
                <p className="font-mono text-xl font-semibold text-white tabular-nums mt-0.5">
                  {totals.zeroToSixty.toFixed(2)} s
                </p>
                {totals.z60Delta < 0 && (
                  <p className="font-mono text-[11px] text-[#E11D38] tabular-nums">
                    {totals.z60Delta.toFixed(2)} s quicker
                  </p>
                )}
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-zinc-400">Quarter Mile</p>
                <p className="font-mono text-xl font-semibold text-white tabular-nums mt-0.5">
                  {trim.quarterMile}
                </p>
                <p className="text-[11px] text-zinc-400">{trim.drivetrain}</p>
              </div>
              <div className="p-4 sm:p-5">
                <p className="text-xs text-zinc-400">Curb Weight</p>
                <p className="font-mono text-xl font-semibold text-white tabular-nums mt-0.5">
                  {formatNumber(totals.curbWeight)} lb
                </p>
                {totals.weightDelta !== 0 && (
                  <p className="font-mono text-[11px] text-zinc-300 tabular-nums">
                    {totals.weightDelta > 0 ? `+${totals.weightDelta}` : totals.weightDelta} lb
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Build Summary Breakdown */}
          <div className="border border-white/10 bg-[#121215] p-6">
            <h2 className="font-display text-xl font-bold text-white">
              Active Build Specification
            </h2>
            <dl className="mt-4 divide-y divide-white/10 text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-400">Base MSRP ({trim.name})</dt>
                <dd className="font-mono font-medium text-white tabular-nums">
                  {formatCurrency(trim.baseMsrp)}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-400">Exterior: {paint.name}</dt>
                <dd className="font-mono font-medium text-white tabular-nums">
                  {paint.price === 0 ? 'Included' : `+${formatCurrency(paint.price)}`}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-400">Wheels: {wheel.name}</dt>
                <dd className="font-mono font-medium text-white tabular-nums">
                  {wheel.price === 0 ? 'Included' : `+${formatCurrency(wheel.price)}`}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-400">Interior: {interior.name}</dt>
                <dd className="font-mono font-medium text-white tabular-nums">
                  {interior.price === 0 ? 'Included' : `+${formatCurrency(interior.price)}`}
                </dd>
              </div>
              {selectedPackages.map((pkg) => (
                <div key={pkg.id} className="py-2.5 flex justify-between gap-4">
                  <dt className="text-zinc-400">Package: {pkg.name}</dt>
                  <dd className="font-mono font-medium text-white tabular-nums">
                    {pkg.price === 0 ? 'No Charge' : `+${formatCurrency(pkg.price)}`}
                  </dd>
                </div>
              ))}
              <div className="pt-3.5 flex justify-between gap-4 font-semibold">
                <dt className="text-white">Total Configured MSRP</dt>
                <dd className="font-mono text-lg text-[#E11D38] tabular-nums">
                  {formatCurrency(totals.totalMsrp)}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right Build Controls Column */}
        <div className="lg:col-span-5 space-y-8 pb-12">
          {/* 01. Trim Selection */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl font-bold text-white">01. Trim Level</h2>
              <span className="text-xs text-zinc-400">{family.trims.length} options</span>
            </div>
            <div className="space-y-2.5">
              {family.trims.map((item) => {
                const active = item.id === trim.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeConfig({ ...config, trimId: item.id });
                      setJustSaved(false);
                    }}
                    className={`w-full text-left p-4 border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E11D38] bg-[#1A1A1F]'
                        : 'border-white/10 bg-[#121215] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {item.engine} · {item.transmission}
                        </p>
                      </div>
                      <p className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                        {formatCurrency(item.baseMsrp)}
                      </p>
                    </div>
                    <p className="mt-2 font-mono text-xs text-zinc-300 tabular-nums">
                      {formatNumber(item.horsepower)} hp · {item.torque} lb-ft · {item.zeroToSixty} s
                      0–60
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 02. Exterior Paint */}
          <section className="space-y-3 pt-6 border-t border-white/10">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl font-bold text-white">02. Exterior Paint</h2>
              <span className="text-xs font-medium text-zinc-400">
                {paint.name} · {paint.finish}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {family.paints.map((item) => {
                const active = item.id === paint.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeConfig({ ...config, paintId: item.id });
                      setJustSaved(false);
                    }}
                    className={`flex items-center gap-3 p-3 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E11D38] bg-[#1A1A1F]'
                        : 'border-white/10 bg-[#121215] hover:border-white/30'
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-full shrink-0 border border-white/25"
                      style={{ backgroundColor: item.hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{item.name}</p>
                      <p className="font-mono text-[11px] text-zinc-400 tabular-nums">
                        {item.price === 0 ? 'Included' : `+${formatCurrency(item.price)}`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 03. Wheels */}
          <section className="space-y-3 pt-6 border-t border-white/10">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-white">03. Wheel Fitment</h2>
              <span className="text-xs text-zinc-400">
                {WHEEL_FINISHES.find((f) => f.id === wheelFinishId)?.label ?? 'Factory Spec'}
              </span>
            </div>
            <div className="space-y-2.5">
              {family.wheels.map((item) => {
                const active = item.id === wheel.id;
                const activeFin =
                  WHEEL_FINISHES.find((f) => f.id === wheelFinishId) ?? WHEEL_FINISHES[0];
                const activeCal =
                  CALIPER_COLORS.find((c) => c.id === caliperId) ?? CALIPER_COLORS[0];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeConfig({ ...config, wheelId: item.id });
                      setJustSaved(false);
                    }}
                    className={`w-full flex items-center justify-between gap-4 p-3.5 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E11D38] bg-[#1A1A1F]'
                        : 'border-white/10 bg-[#121215] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <WheelGraphic
                        wheelId={item.id}
                        finish={activeFin}
                        caliperHex={activeCal.hex}
                        size={52}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          {item.size} · {item.note}
                          {item.weightDelta !== 0 ? ` (${item.weightDelta} lb)` : ''}
                        </p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                      {item.price === 0 ? 'Included' : `+${formatCurrency(item.price)}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 04. Interior Trim */}
          <section className="space-y-3 pt-6 border-t border-white/10">
            <h2 className="font-display text-2xl font-bold text-white">04. Interior Trim</h2>
            <div className="space-y-2.5">
              {family.interiors.map((item) => {
                const active = item.id === interior.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChangeConfig({ ...config, interiorId: item.id });
                      setJustSaved(false);
                    }}
                    className={`w-full flex items-center justify-between gap-4 p-4 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#E11D38] bg-[#1A1A1F]'
                        : 'border-white/10 bg-[#121215] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className="w-8 h-8 rounded-sm border border-white/25 shrink-0 flex overflow-hidden"
                        aria-hidden="true"
                      >
                        <span className="w-2/3 h-full" style={{ backgroundColor: item.swatchHex }} />
                        <span className="w-1/3 h-full" style={{ backgroundColor: item.accentHex }} />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{item.name}</p>
                        <p className="text-xs text-zinc-400 mt-0.5">{item.material}</p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                      {item.price === 0 ? 'Included' : `+${formatCurrency(item.price)}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 05. Performance & Packages */}
          <section className="space-y-3 pt-6 border-t border-white/10">
            <h2 className="font-display text-2xl font-bold text-white">
              05. Performance &amp; Packages
            </h2>
            <div className="space-y-2.5">
              {family.packages.map((pkg) => {
                const selected = config.packageIds.includes(pkg.id);
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => handleTogglePackage(pkg.id)}
                    className={`w-full flex items-start justify-between gap-4 p-4 border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#E11D38] bg-[#1A1A1F]'
                        : 'border-white/10 bg-[#121215] hover:border-white/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 w-5 h-5 shrink-0 border flex items-center justify-center transition-colors ${
                          selected
                            ? 'bg-[#E11D38] border-[#E11D38] text-white'
                            : 'border-zinc-600 bg-black/40'
                        }`}
                        aria-hidden="true"
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">{pkg.name}</p>
                        <p className="text-xs text-zinc-400 mt-0.5 leading-relaxed">
                          {pkg.description}
                        </p>
                        <p className="text-[11px] font-mono text-zinc-300 mt-1.5">
                          {pkg.category}
                          {pkg.hpDelta ? ` · +${pkg.hpDelta} hp` : ''}
                          {pkg.weightDelta
                            ? ` · ${pkg.weightDelta > 0 ? '+' : ''}${pkg.weightDelta} lb`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-semibold text-white tabular-nums shrink-0">
                      {pkg.price === 0 ? 'No Charge' : `+${formatCurrency(pkg.price)}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 06. Contiguous Summary & Action Bar */}
          <section className="p-6 border border-[#E11D38]/60 bg-[#121215] srt-grid-bg text-white space-y-5">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs text-zinc-400">Net Configured Price</p>
                <p className="font-mono text-3xl font-semibold tabular-nums mt-0.5">
                  {formatCurrency(totals.totalMsrp)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-400">Est. Finance (72 mo)</p>
                <p className="font-mono text-lg font-medium text-[#E11D38] tabular-nums mt-0.5">
                  {formatCurrency(totals.estMonthly)}/mo
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="build-nickname" className="block text-xs text-zinc-400 mb-1.5">
                Build Nickname (optional)
              </label>
              <input
                id="build-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={`${family.shortName} ${trim.name.split(' ')[0]}`}
                maxLength={40}
                className="w-full px-3.5 py-2.5 text-sm bg-[#09090B] border border-white/20 text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#E11D38]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleSave}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold border border-white/30 text-white hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
              >
                {justSaved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                {justSaved ? 'Saved to Garage' : 'Save to Garage'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onFinanceBuild(totals.totalMsrp, `${family.shortName} ${trim.name}`)
                }
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#E11D38] hover:bg-[#B9132B] text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                Finance This Build
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Est. monthly figure assumes 15% down, 6.2% APR, 7.5% sales tax, and $2,090
              destination/title fees. Adjust every input in Financing.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
