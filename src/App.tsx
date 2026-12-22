import { useEffect, useState } from 'react';
import { ConfiguratorView, type ActiveConfigState } from './components/ConfiguratorView';
import { FinancingView } from './components/FinancingView';
import { Footer } from './components/Footer';
import { GarageView } from './components/GarageView';
import { Header } from './components/Header';
import { ShowroomView } from './components/ShowroomView';
import { VehicleDetailModal } from './components/VehicleDetailModal';
import { INITIAL_SAVED_BUILDS, VEHICLE_FAMILIES } from './data/dodgeCatalog';
import type {
  AppView,
  DealerQuoteRequest,
  FinanceParams,
  LineupShowcaseItem,
  SavedBuild,
  VehicleFamily,
} from './types/dodge';

const STORAGE_BUILDS_KEY = 'dodge_showroom_saved_builds_v1';
const STORAGE_QUOTES_KEY = 'dodge_showroom_quotes_v1';

const DEFAULT_CONFIG: ActiveConfigState = {
  familyId: 'challenger',
  trimId: 'challenger-demon-170',
  paintId: 'destroyer-gray',
  wheelId: 'w-devils-rim',
  interiorId: 'i-houndstooth',
  packageIds: [],
};

const DEFAULT_FINANCE: FinanceParams = {
  vehiclePrice: 96666,
  downPayment: Math.round(96666 * 0.15),
  tradeInValue: 0,
  tradeInPayoff: 0,
  salesTaxRate: 7.5,
  destinationFee: 1595,
  docTitleFee: 495,
  termMonths: 72,
  apr: 6.2,
  creditTierId: 'good',
  leaseTermMonths: 36,
  annualMiles: 12000,
  moneyFactor: 0.00258,
  residualPct: 56,
  leaseDueAtSigningCash: 3500,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('showroom');
  const [config, setConfig] = useState<ActiveConfigState>(DEFAULT_CONFIG);
  const [financeParams, setFinanceParams] = useState<FinanceParams>(DEFAULT_FINANCE);
  const [financeLabel, setFinanceLabel] = useState<string>('Challenger SRT Demon 170');
  const [inspectedVehicle, setInspectedVehicle] = useState<LineupShowcaseItem | null>(null);

  const [savedBuilds, setSavedBuilds] = useState<SavedBuild[]>(() =>
    readStorage<SavedBuild[]>(STORAGE_BUILDS_KEY, INITIAL_SAVED_BUILDS)
  );
  const [quotes, setQuotes] = useState<DealerQuoteRequest[]>(() =>
    readStorage<DealerQuoteRequest[]>(STORAGE_QUOTES_KEY, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BUILDS_KEY, JSON.stringify(savedBuilds));
    } catch {
      // ignore storage quota errors
    }
  }, [savedBuilds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(quotes));
    } catch {
      // ignore storage quota errors
    }
  }, [quotes]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenConfigurator = (
    family?: VehicleFamily,
    trimId?: string,
    paintId?: string
  ) => {
    if (family && family !== 'heritage') {
      const target = VEHICLE_FAMILIES.find((f) => f.id === family) ?? VEHICLE_FAMILIES[0];
      const nextTrim = target.trims.find((t) => t.id === trimId) ?? target.trims[0];
      const nextPaint = target.paints.find((p) => p.id === paintId) ?? target.paints[0];
      setConfig({
        familyId: target.id,
        trimId: nextTrim.id,
        paintId: nextPaint.id,
        wheelId: target.wheels[0].id,
        interiorId: target.interiors[0].id,
        packageIds: [],
      });
    }
    setInspectedVehicle(null);
    navigate('configurator');
  };

  const handleOpenFinancing = (vehiclePrice?: number, label?: string) => {
    if (typeof vehiclePrice === 'number' && vehiclePrice > 0) {
      setFinanceParams((prev) => ({
        ...prev,
        vehiclePrice,
        downPayment: Math.round(vehiclePrice * 0.15),
      }));
    }
    if (label) {
      setFinanceLabel(label);
    }
    setInspectedVehicle(null);
    navigate('financing');
  };

  const handleSaveBuild = (build: SavedBuild) => {
    setSavedBuilds((prev) => [build, ...prev]);
  };

  const handleDeleteBuild = (buildId: string) => {
    setSavedBuilds((prev) => prev.filter((b) => b.id !== buildId));
  };

  const handleEditSavedBuild = (build: SavedBuild) => {
    setConfig({
      familyId: build.familyId,
      trimId: build.trimId,
      paintId: build.paintId,
      wheelId: build.wheelId,
      interiorId: build.interiorId,
      packageIds: build.packageIds,
    });
    navigate('configurator');
  };

  const handleSubmitQuote = (quote: DealerQuoteRequest) => {
    setQuotes((prev) => [quote, ...prev]);
  };

  const handleDeleteQuote = (quoteId: string) => {
    setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-white">
      <Header
        activeView={activeView}
        onNavigate={navigate}
        savedCount={savedBuilds.length}
      />

      <main className="flex-1">
        {activeView === 'showroom' && (
          <ShowroomView
            onOpenConfigurator={handleOpenConfigurator}
            onOpenFinancing={handleOpenFinancing}
            onSelectVehicle={(vehicle) => setInspectedVehicle(vehicle)}
          />
        )}

        {activeView === 'configurator' && (
          <ConfiguratorView
            config={config}
            onChangeConfig={setConfig}
            onSaveBuild={handleSaveBuild}
            onFinanceBuild={(price, label) => handleOpenFinancing(price, label)}
          />
        )}

        {activeView === 'financing' && (
          <FinancingView
            params={financeParams}
            selectedLabel={financeLabel}
            onChangeParams={setFinanceParams}
            onChangeLabel={setFinanceLabel}
            savedBuilds={savedBuilds}
            onSubmitQuote={handleSubmitQuote}
          />
        )}

        {activeView === 'garage' && (
          <GarageView
            savedBuilds={savedBuilds}
            quotes={quotes}
            onEditBuild={handleEditSavedBuild}
            onFinanceBuild={(build) =>
              handleOpenFinancing(build.totalMsrp, `${build.nickname} (${build.trimName})`)
            }
            onDeleteBuild={handleDeleteBuild}
            onDeleteQuote={handleDeleteQuote}
            onOpenConfigurator={() => navigate('configurator')}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <VehicleDetailModal
        vehicle={inspectedVehicle}
        onClose={() => setInspectedVehicle(null)}
        onConfigure={(vehicle) =>
          handleOpenConfigurator(vehicle.family, vehicle.presetTrimId, vehicle.presetPaintId)
        }
        onFinance={(vehicle) => handleOpenFinancing(vehicle.msrp, vehicle.name)}
      />
    </div>
  );
}
