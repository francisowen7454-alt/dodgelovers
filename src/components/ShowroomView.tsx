import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { LINEUP_SHOWCASE } from '../data/dodgeCatalog';
import type { LineupShowcaseItem, VehicleFamily } from '../types/dodge';
import { formatCurrency, quickMonthlyEstimate } from '../utils/finance';
import { PerformanceLab } from './PerformanceLab';

interface ShowroomViewProps {
  onOpenConfigurator: (family?: VehicleFamily, trimId?: string, paintId?: string) => void;
  onOpenFinancing: (vehiclePrice?: number, label?: string) => void;
  onSelectVehicle: (vehicle: LineupShowcaseItem) => void;
}

interface HeroChapter {
  id: string;
  eyebrow: string;
  headline: string;
  copy: string;
  video: string;
  poster: string;
  ctaLabel: string;
  family: VehicleFamily;
  trimId: string;
  paintId: string;
}

const HERO_CHAPTERS: HeroChapter[] = [
  {
    id: 'charger-wb',
    eyebrow: 'SRT Widebody Flagship',
    headline: 'Engineered for straight-line force and widebody control.',
    copy: 'Configure Challenger, Charger, Viper, and Durango SRT models with authentic heritage paints, forged wheels, and real-time loan or lease calculators.',
    video: '/assets/reels/reel-viper-charger.mp4',
    poster: '/assets/reels/reel-viper-charger.jpg',
    ctaLabel: 'Configure Charger Hellcat',
    family: 'charger',
    trimId: 'charger-hellcat-wb',
    paintId: 'pitch-black',
  },
  {
    id: 'demon-highway',
    eyebrow: '2023 Last Call Series',
    headline: '1,025 horsepower on street-legal drag radials.',
    copy: 'Factory transbrake launch, E85 calibration, and an 8.91-second quarter-mile straight from the showroom floor.',
    video: '/assets/cars/highway-wide.mp4',
    poster: '/assets/cars/highway-wide-poster.jpg',
    ctaLabel: 'Configure Demon 170',
    family: 'challenger',
    trimId: 'challenger-demon-170',
    paintId: 'destroyer-gray',
  },
  {
    id: 'showroom-unveil',
    eyebrow: 'Collector Delivery',
    headline: 'Every detail tailored before the cover comes off.',
    copy: 'Dial in Laguna leather, satin black hoods, Brembo six-piston calipers, and compare exact 36- to 84-month payment schedules.',
    video: '/assets/reels/reel-unveil.mp4',
    poster: '/assets/reels/reel-unveil.jpg',
    ctaLabel: 'Start Custom Build',
    family: 'challenger',
    trimId: 'challenger-hellcat',
    paintId: 'pitch-black',
  },
];

const FILTER_OPTIONS: { id: 'all' | VehicleFamily; label: string }[] = [
  { id: 'all', label: 'All Models' },
  { id: 'challenger', label: 'Challenger' },
  { id: 'charger', label: 'Charger' },
  { id: 'viper', label: 'Viper' },
  { id: 'durango', label: 'Durango SRT' },
  { id: 'heritage', label: 'Heritage' },
];

export function ShowroomView({
  onOpenConfigurator,
  onOpenFinancing,
  onSelectVehicle,
}: ShowroomViewProps) {
  const [filter, setFilter] = useState<'all' | VehicleFamily>('all');
  const [heroIndex, setHeroIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lineupRef = useRef<HTMLElement | null>(null);
  const reelsRef = useRef<HTMLDivElement | null>(null);

  const chapter = HERO_CHAPTERS[heroIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_CHAPTERS.length);
    }, 9000);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const filteredVehicles =
    filter === 'all'
      ? LINEUP_SHOWCASE
      : LINEUP_SHOWCASE.filter((item) => item.family === filter);

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const scrollToLineup = () => {
    lineupRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const comparisonRows = [
    LINEUP_SHOWCASE[0],
    LINEUP_SHOWCASE[5],
    LINEUP_SHOWCASE[4],
    LINEUP_SHOWCASE[6],
    LINEUP_SHOWCASE[8],
  ];

  return (
    <div className="bg-[#09090B] text-[#FAFAFA]">
      {/* 1. Full-Bleed Multi-Chapter Video Hero */}
      <section className="relative w-full min-h-[600px] lg:min-h-[680px] bg-black overflow-hidden flex flex-col justify-end border-b border-white/10">
        <video
          key={chapter.video}
          ref={videoRef}
          src={chapter.video}
          poster={chapter.poster}
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80 transition-opacity duration-500"
          aria-label={chapter.headline}
        />

        {/* Deep motorsport contrast scrims */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/45 to-[#09090B]/30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#09090B]/92 via-[#09090B]/45 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[1400px] w-full mx-auto px-6 pb-10 pt-32">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-10">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#E11D38] tracking-wide">
                {chapter.eyebrow}
              </p>
              <h1
                className="mt-3 font-display font-extrabold text-white tracking-tight leading-[0.95]"
                style={{
                  fontSize: 'clamp(2.85rem, 5.6vw, 5.15rem)',
                  textWrap: 'balance',
                }}
              >
                {chapter.headline}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
                {chapter.copy}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() =>
                    onOpenConfigurator(chapter.family, chapter.trimId, chapter.paintId)
                  }
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  {chapter.ctaLabel}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={scrollToLineup}
                  className="text-sm font-medium text-white border-b border-white/50 hover:border-white pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Explore Lineup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('engine-audio-deck');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    } else {
                      reelsRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className="text-sm font-medium text-zinc-300 hover:text-white border-b border-white/25 hover:border-white pb-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Engine Sounds
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleVideo}
              className="self-start lg:self-end inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white/90 bg-black/60 hover:bg-black border border-white/25 backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={isPlaying ? 'Pause hero video' : 'Play hero video'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause Reel' : 'Play Reel'}
            </button>
          </div>

          {/* Interactive Chapter Selector Bar */}
          <div className="mt-10 grid grid-cols-3 gap-4 pt-6 border-t border-white/15">
            {HERO_CHAPTERS.map((item, idx) => {
              const active = idx === heroIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className="text-left group cursor-pointer"
                >
                  <div className="h-[2px] w-full bg-white/20 overflow-hidden mb-2.5">
                    <div
                      className={`h-full transition-all duration-300 ${
                        active ? 'w-full bg-[#E11D38]' : 'w-0 group-hover:w-1/3 bg-white/60'
                      }`}
                    />
                  </div>
                  <p
                    className={`text-xs font-medium truncate ${
                      active ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'
                    }`}
                  >
                    0{idx + 1}. {item.eyebrow}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-width 4-column performance baseline strip */}
      <section className="border-b border-white/10 bg-[#121215]">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
          <div className="py-7 pr-6">
            <p className="font-mono text-3xl font-semibold text-white tabular-nums">1,025 hp</p>
            <p className="mt-1 text-sm text-zinc-400">Peak E85 supercharged output</p>
          </div>
          <div className="py-7 lg:px-8 pl-6">
            <p className="font-mono text-3xl font-semibold text-white tabular-nums">1.66 s</p>
            <p className="mt-1 text-sm text-zinc-400">0–60 mph on prepared drag surface</p>
          </div>
          <div className="py-7 pr-6 lg:px-8">
            <p className="font-mono text-3xl font-semibold text-white tabular-nums">945 lb-ft</p>
            <p className="mt-1 text-sm text-zinc-400">Peak torque with transbrake launch</p>
          </div>
          <div className="py-7 pl-6 lg:pl-8">
            <p className="font-mono text-3xl font-semibold text-white tabular-nums">206 mph</p>
            <p className="mt-1 text-sm text-zinc-400">Viper GTS top track speed</p>
          </div>
        </div>
      </section>

      {/* 2. Featured Lineup Grid (Clean Recessed Studio Bays on Obsidian Canvas) */}
      <section ref={lineupRef} id="lineup" className="max-w-[1400px] mx-auto px-6 py-16 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <p className="text-xs font-medium text-[#E11D38] tracking-wide">Factory Showroom</p>
            <h2 className="mt-1 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Performance Lineup
            </h2>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 p-1 bg-[#121215] border border-white/10"
            role="tablist"
            aria-label="Filter models by family"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-[#E11D38] text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-9">
          {filteredVehicles.map((vehicle) => {
            const estMonthly = quickMonthlyEstimate(vehicle.msrp);
            return (
              <article
                key={vehicle.id}
                className="group flex flex-col border border-white/10 bg-[#121215] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-white/30"
              >
                {/* Crisp uniform studio cyclorama bay */}
                <button
                  type="button"
                  onClick={() => onSelectVehicle(vehicle)}
                  className="block w-full bg-[#F4F4F5] aspect-[16/9] overflow-hidden cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-[#E11D38] focus-visible:outline-offset-[-2px]"
                >
                  <img
                    src={vehicle.image}
                    alt={vehicle.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                  />
                </button>

                <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                  <div>
                    <p className="text-xs text-zinc-400">
                      {vehicle.year}
                      <span aria-hidden="true"> · </span>
                      {vehicle.categoryLabel}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-white leading-tight">
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(vehicle)}
                        className="text-left hover:text-[#E11D38] transition-colors cursor-pointer"
                      >
                        {vehicle.name}
                      </button>
                    </h3>
                    <p className="mt-2 text-xs font-mono text-zinc-300 tabular-nums">
                      {vehicle.horsepower.toLocaleString()} hp · {vehicle.zeroToSixty} 0–60 ·{' '}
                      {vehicle.drivetrain}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-zinc-400">
                        {vehicle.configurable ? 'Starting MSRP' : 'Est. Valuation'}
                      </p>
                      <p className="font-mono text-lg font-semibold text-white tabular-nums">
                        {formatCurrency(vehicle.msrp)}
                      </p>
                      <p className="font-mono text-xs text-zinc-400 tabular-nums">
                        ~{formatCurrency(estMonthly)}/mo
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(vehicle)}
                        className="text-xs font-semibold text-zinc-400 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                      >
                        Specs
                      </button>
                      {vehicle.configurable ? (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenConfigurator(
                              vehicle.family,
                              vehicle.presetTrimId,
                              vehicle.presetPaintId
                            )
                          }
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Configure
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onOpenFinancing(vehicle.msrp, vehicle.name)}
                          className="px-3.5 py-2 text-xs font-semibold text-white border border-white/25 hover:border-white transition-colors whitespace-nowrap cursor-pointer"
                        >
                          Finance
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Multi-Reel Theater + Engine Rev Acoustics + Drag Strip Comparator */}
      <section
        ref={reelsRef}
        className="border-t border-b border-white/10 bg-[#0D0D10] py-16 sm:py-20"
      >
        <div className="max-w-[1400px] mx-auto px-6">
          <PerformanceLab onOpenConfigurator={onOpenConfigurator} />
        </div>
      </section>

      {/* 4. Flagship Specification Matrix */}
      <section className="max-w-[1400px] mx-auto px-6 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Flagship Specification Matrix
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Factory figures compared across Dodge’s core coupe, sedan, V10, and SUV flagships.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenFinancing()}
            className="text-sm font-semibold text-[#E11D38] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Compare Payment Scenarios
          </button>
        </div>

        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-xs font-medium text-zinc-400">
                <th className="py-4 pr-4">Model</th>
                <th className="py-4 px-4">Powertrain</th>
                <th className="py-4 px-4 text-right">Horsepower</th>
                <th className="py-4 px-4 text-right">Torque</th>
                <th className="py-4 px-4 text-right">0–60 mph</th>
                <th className="py-4 px-4 text-right">MSRP</th>
                <th className="py-4 pl-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {comparisonRows.map((row) => (
                <tr key={row.id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={row.image}
                        alt={row.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-11 object-contain bg-[#F4F4F5] shrink-0"
                      />
                      <span className="font-semibold text-white whitespace-nowrap">
                        {row.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-zinc-400">{row.engine}</td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-white">
                    {row.horsepower.toLocaleString()} hp
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-white">
                    {row.torque.toLocaleString()} lb-ft
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums text-white">
                    {row.zeroToSixty}
                  </td>
                  <td className="py-4 px-4 text-right font-mono tabular-nums font-semibold text-white">
                    {formatCurrency(row.msrp)}
                  </td>
                  <td className="py-4 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenConfigurator(row.family, row.presetTrimId, row.presetPaintId)
                      }
                      className="text-xs font-semibold text-[#E11D38] hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Build
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
