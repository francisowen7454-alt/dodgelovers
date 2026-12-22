import { useEffect } from 'react';
import { X, ArrowRight, Calculator } from 'lucide-react';
import type { LineupShowcaseItem } from '../types/dodge';
import { formatCurrency, quickMonthlyEstimate } from '../utils/finance';

interface VehicleDetailModalProps {
  vehicle: LineupShowcaseItem | null;
  onClose: () => void;
  onConfigure: (vehicle: LineupShowcaseItem) => void;
  onFinance: (vehicle: LineupShowcaseItem) => void;
}

export function VehicleDetailModal({
  vehicle,
  onClose,
  onConfigure,
  onFinance,
}: VehicleDetailModalProps) {
  useEffect(() => {
    if (!vehicle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [vehicle, onClose]);

  if (!vehicle) return null;

  const estMonthly = quickMonthlyEstimate(vehicle.msrp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl bg-[#121215] border border-white/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <p className="text-xs font-medium text-zinc-400">
            {vehicle.year} · {vehicle.categoryLabel}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close specifications modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 bg-[#F4F4F5] flex items-center justify-center p-6 sm:p-8">
              <img
                src={vehicle.image}
                alt={vehicle.name}
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain max-h-[300px]"
              />
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <h2
                  id="vehicle-modal-title"
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-none"
                >
                  {vehicle.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {vehicle.description}
                </p>

                <div className="mt-6 pt-5 border-t border-white/10 flex items-baseline justify-between">
                  <div>
                    <p className="text-xs text-zinc-400">
                      {vehicle.configurable ? 'Starting MSRP' : 'Collector Valuation'}
                    </p>
                    <p className="font-mono text-2xl font-semibold text-white tabular-nums mt-0.5">
                      {formatCurrency(vehicle.msrp)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-zinc-400">Est. Finance</p>
                    <p className="font-mono text-base font-medium text-[#E11D38] tabular-nums mt-0.5">
                      {formatCurrency(estMonthly)}/mo
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                {vehicle.configurable && (
                  <button
                    type="button"
                    onClick={() => onConfigure(vehicle)}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors cursor-pointer"
                  >
                    Configure This Model
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onFinance(vehicle)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white border border-white/25 hover:border-white transition-colors cursor-pointer"
                >
                  <Calculator className="w-4 h-4" />
                  Estimate Monthly Payments
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/10 divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            <div className="p-5">
              <p className="text-xs text-zinc-400">Horsepower</p>
              <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
                {vehicle.horsepower.toLocaleString()} hp
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-zinc-400">Peak Torque</p>
              <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
                {vehicle.torque.toLocaleString()} lb-ft
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-zinc-400">0–60 mph</p>
              <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
                {vehicle.zeroToSixty}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-zinc-400">Quarter Mile</p>
              <p className="font-mono text-xl font-semibold text-white tabular-nums mt-1">
                {vehicle.quarterMile}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-white/10 bg-[#09090B] divide-y sm:divide-y-0 sm:divide-x divide-white/10">
            <div className="p-5">
              <p className="text-xs text-zinc-400">Engine</p>
              <p className="text-sm font-medium text-white mt-1">{vehicle.engine}</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-zinc-400">Top Speed</p>
              <p className="font-mono text-sm font-medium text-white tabular-nums mt-1">
                {vehicle.topSpeed}
              </p>
            </div>
            <div className="p-5">
              <p className="text-xs text-zinc-400">Drivetrain</p>
              <p className="text-sm font-medium text-white mt-1">{vehicle.drivetrain}</p>
            </div>
            <div className="p-5">
              <p className="text-xs text-zinc-400">Transmission</p>
              <p className="text-sm font-medium text-white mt-1">{vehicle.transmission}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
