import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gauge,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { VehicleFamily } from '../types/dodge';
import {
  ENGINE_TRACKS,
  engineAudio,
  evaluateTrackAtTime,
  type EngineProfileId,
} from '../utils/engineAudio';

interface ReelItem {
  id: string;
  title: string;
  subtitle: string;
  video: string;
  poster: string;
  duration: string;
  configureFamily: VehicleFamily;
  configureTrimId: string;
  configurePaintId: string;
}

const SRT_REELS: ReelItem[] = [
  {
    id: 'matte-charger',
    title: 'Matte Charger & Night Viper',
    subtitle: 'Widebody sedan highway roll and track-spec V10 coupe.',
    video: '/assets/reels/reel-viper-charger.mp4',
    poster: '/assets/reels/reel-viper-charger.jpg',
    duration: '0:09',
    configureFamily: 'charger',
    configureTrimId: 'charger-hellcat-wb',
    configurePaintId: 'pitch-black',
  },
  {
    id: 'unveil',
    title: 'Showroom Black Silk Unveil',
    subtitle: 'Pitch Black Widebody turntable reveal with Brembo red calipers.',
    video: '/assets/reels/reel-unveil.mp4',
    poster: '/assets/reels/reel-unveil.jpg',
    duration: '0:07',
    configureFamily: 'challenger',
    configureTrimId: 'challenger-hellcat',
    configurePaintId: 'pitch-black',
  },
  {
    id: 'scissor',
    title: 'Scissor-Door Scat Pack',
    subtitle: 'Bronze forged five-spoke wheels and slammed widebody stance.',
    video: '/assets/reels/reel-scissor.mp4',
    poster: '/assets/reels/reel-scissor.jpg',
    duration: '0:12',
    configureFamily: 'challenger',
    configureTrimId: 'challenger-rt-scat',
    configurePaintId: 'pitch-black',
  },
  {
    id: 'highway-roll',
    title: 'Destroyer Gray Widebody Roll',
    subtitle: 'Satin black hood, drag pack radials, and rolling highway pull.',
    video: '/assets/reels/reel-highway-roll.mp4',
    poster: '/assets/reels/reel-highway-roll.jpg',
    duration: '0:09',
    configureFamily: 'challenger',
    configureTrimId: 'challenger-demon-170',
    configurePaintId: 'destroyer-gray',
  },
  {
    id: 'convoy',
    title: 'White Trio Rollout',
    subtitle: 'Challenger, Charger, and TRX formation run at golden hour.',
    video: '/assets/reels/reel-convoy.mp4',
    poster: '/assets/reels/reel-convoy.jpg',
    duration: '0:09',
    configureFamily: 'charger',
    configureTrimId: 'charger-redeye-wb',
    configurePaintId: 'white-knuckle',
  },
  {
    id: 'rooftop',
    title: 'Rooftop Hellcat Light Show',
    subtitle: 'Crimson widebody custom under-glow on an urban skyline deck.',
    video: '/assets/reels/reel-rooftop.mp4',
    poster: '/assets/reels/reel-rooftop.jpg',
    duration: '0:07',
    configureFamily: 'challenger',
    configureTrimId: 'challenger-redeye',
    configurePaintId: 'torred',
  },
  {
    id: 'meet',
    title: 'Red Challenger Meet Lineup',
    subtitle: 'Street-club convoy packed with TorRed widebody coupes.',
    video: '/assets/reels/reel-meet.mp4',
    poster: '/assets/reels/reel-meet.jpg',
    duration: '0:06',
    configureFamily: 'challenger',
    configureTrimId: 'challenger-rt-scat',
    configurePaintId: 'torred',
  },
];

const DRAG_CANDIDATES = [
  { id: 'demon-170', name: 'Challenger Demon 170', quarter: 8.91, trap: 151.2, image: '/assets/cars/demon-170-gray.webp', color: '#E11D38' },
  { id: 'charger-redeye', name: 'Charger Redeye WB', quarter: 10.6, trap: 129.0, image: '/assets/cars/charger-redeye-red.webp', color: '#FAFAFA' },
  { id: 'viper-acr', name: 'Viper SRT-10 ACR', quarter: 11.1, trap: 128.4, image: '/assets/cars/viper-acr-yellow.webp', color: '#EAB308' },
  { id: 'daytona-scat', name: 'Charger Daytona Scat Pack', quarter: 11.5, trap: 121.0, image: '/assets/cars/charger-daytona-scat-purple.webp', color: '#A855F7' },
  { id: 'durango-hellcat', name: 'Durango SRT Hellcat', quarter: 11.5, trap: 118.0, image: '/assets/cars/durango-purple.webp', color: '#3B82F6' },
  { id: 'scat-pack', name: 'Challenger R/T Scat Pack', quarter: 12.4, trap: 114.5, image: '/assets/cars/challenger-red.webp', color: '#F97316' },
];

function formatAudioTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface PerformanceLabProps {
  onOpenConfigurator: (family?: VehicleFamily, trimId?: string, paintId?: string) => void;
}

export function PerformanceLab({ onOpenConfigurator }: PerformanceLabProps) {
  // Multi-reel theater state
  const [activeReelIndex, setActiveReelIndex] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const theaterVideoRef = useRef<HTMLVideoElement | null>(null);
  const activeReel = SRT_REELS[activeReelIndex];

  // Engine & Exhaust Sound Simulator state
  const [trackIndex, setTrackIndex] = useState(1); // default: Hellcat Whine
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [isLooping, setIsLooping] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [trackTime, setTrackTime] = useState(0);
  const [revving, setRevving] = useState(false);

  const [telemetry, setTelemetry] = useState({
    rpm: 0,
    boostPsi: 0,
    gear: 1,
    decibels: 0,
    phaseLabel: 'Standby',
  });

  const activeTrack = ENGINE_TRACKS[trackIndex];
  const activeProfileId: EngineProfileId = activeTrack.id;

  const trackTimeRef = useRef(0);
  const revvingRef = useRef(false);
  const manualRpmRef = useRef(820);
  const loopRef = useRef(isLooping);
  const prevGearRef = useRef(1);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Quarter-mile drag comparator state
  const [laneAId, setLaneAId] = useState('demon-170');
  const [laneBId, setLaneBId] = useState('charger-redeye');
  const [raceRunning, setRaceRunning] = useState(false);
  const [raceElapsed, setRaceElapsed] = useState(0);
  const [raceFinished, setRaceFinished] = useState(false);

  const laneA = DRAG_CANDIDATES.find((c) => c.id === laneAId) ?? DRAG_CANDIDATES[0];
  const laneB = DRAG_CANDIDATES.find((c) => c.id === laneBId) ?? DRAG_CANDIDATES[1];

  useEffect(() => {
    revvingRef.current = revving;
  }, [revving]);

  useEffect(() => {
    loopRef.current = isLooping;
  }, [isLooping]);

  useEffect(() => {
    engineAudio.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    engineAudio.setMuted(isMuted);
  }, [isMuted]);

  // Audio playback loop + live canvas spectrum visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx2d = canvas?.getContext('2d') ?? null;
    const freqBins = new Uint8Array(new ArrayBuffer(128));

    const drawIdleBars = () => {
      if (!canvas || !ctx2d) return;
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.clearRect(0, 0, w, h);
      const count = 44;
      const gap = 3;
      const barW = (w - gap * (count - 1)) / count;
      for (let i = 0; i < count; i++) {
        const barH = 3;
        ctx2d.fillStyle = 'rgba(255,255,255,0.14)';
        ctx2d.fillRect(i * (barW + gap), h - barH, barW, barH);
      }
    };

    if (!isPlayingAudio) {
      drawIdleBars();
      setTelemetry({
        rpm: 0,
        boostPsi: 0,
        gear: 1,
        decibels: 0,
        phaseLabel: 'Standby',
      });
      return;
    }

    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      let rpm = activeTrack.idleRpm;
      let boostPsi = 0;
      let gear = 1;
      let decibels = 76;
      let phaseLabel = 'Idle';
      let throttle = 0.08;

      if (revvingRef.current) {
        // Manual redline throttle override
        const target = activeTrack.redline;
        manualRpmRef.current += (target - manualRpmRef.current) * Math.min(1, dt * 5.2);
        rpm = Math.round(manualRpmRef.current);
        const ratio = Math.max(0, Math.min(1, (rpm - activeTrack.idleRpm) / (activeTrack.redline - activeTrack.idleRpm)));
        boostPsi = ratio * activeTrack.maxBoostPsi;
        throttle = 1.0;
        gear = Math.max(1, prevGearRef.current);
        decibels = Math.round(86 + ratio * (activeTrack.peakDb - 86));
        phaseLabel = 'Manual Redline Hold';
      } else {
        trackTimeRef.current += dt;
        if (trackTimeRef.current >= activeTrack.durationSec) {
          if (loopRef.current) {
            trackTimeRef.current = 0;
          } else {
            trackTimeRef.current = activeTrack.durationSec;
            setTrackTime(activeTrack.durationSec);
            engineAudio.stop();
            setIsPlayingAudio(false);
            return;
          }
        }

        const evalFrame = evaluateTrackAtTime(activeTrack, trackTimeRef.current);
        rpm = evalFrame.rpm;
        manualRpmRef.current = rpm;
        boostPsi = evalFrame.boostPsi;
        gear = evalFrame.gear;
        decibels = evalFrame.decibels;
        phaseLabel = evalFrame.phaseLabel;
        throttle = evalFrame.throttle;

        // Trigger combustion crack on hard upshift or launch onset
        if (
          gear > prevGearRef.current ||
          (activeTrack.id === 'demon_roar' && phaseLabel === 'Drag Radial Launch' && Math.abs(trackTimeRef.current - 3.0) < 0.08)
        ) {
          engineAudio.triggerExhaustCrack();
        }
        prevGearRef.current = gear;
        setTrackTime(trackTimeRef.current);
      }

      engineAudio.update(rpm, throttle);
      setTelemetry({ rpm, boostPsi, gear, decibels, phaseLabel });

      // Draw real Web Audio spectrum bars
      if (canvas && ctx2d) {
        const w = canvas.width;
        const h = canvas.height;
        ctx2d.clearRect(0, 0, w, h);
        const hasData = engineAudio.getFrequencyData(freqBins);
        const count = 44;
        const gap = 3;
        const barW = (w - gap * (count - 1)) / count;

        for (let i = 0; i < count; i++) {
          const binIdx = Math.min(freqBins.length - 1, Math.floor(i * 1.45));
          const mag = hasData ? freqBins[binIdx] / 255 : 0.06;
          const boosted = Math.max(0.05, Math.min(1, mag * 1.18));
          const barH = Math.max(3, boosted * (h - 6));
          const hot = i > count * 0.62 || boosted > 0.72;
          ctx2d.fillStyle = hot ? '#E11D38' : '#E4E4E7';
          ctx2d.fillRect(i * (barW + gap), h - barH, barW, barH);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingAudio, activeTrack]);

  useEffect(() => {
    return () => {
      engineAudio.stop();
    };
  }, []);

  // Drag strip simulation animation
  useEffect(() => {
    if (!raceRunning) return;
    const maxTime = Math.max(laneA.quarter, laneB.quarter);
    const startTime = performance.now();
    let rafId = 0;
    const speedFactor = 2.6;

    const frame = (now: number) => {
      const simSeconds = ((now - startTime) / 1000) * speedFactor;
      if (simSeconds >= maxTime) {
        setRaceElapsed(maxTime);
        setRaceRunning(false);
        setRaceFinished(true);
        return;
      }
      setRaceElapsed(simSeconds);
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [raceRunning, laneA.quarter, laneB.quarter]);

  const togglePlayAudio = () => {
    if (isPlayingAudio) {
      setRevving(false);
      engineAudio.stop();
      setIsPlayingAudio(false);
    } else {
      if (trackTimeRef.current >= activeTrack.durationSec - 0.1) {
        trackTimeRef.current = 0;
        setTrackTime(0);
      }
      prevGearRef.current = 1;
      engineAudio.setVolume(volume);
      engineAudio.setMuted(isMuted);
      engineAudio.start(activeProfileId);
      setIsPlayingAudio(true);
    }
  };

  const selectTrack = (nextIndex: number, autoStart = false) => {
    const wrapped = (nextIndex + ENGINE_TRACKS.length) % ENGINE_TRACKS.length;
    const targetTrack = ENGINE_TRACKS[wrapped];
    setTrackIndex(wrapped);
    trackTimeRef.current = 0;
    setTrackTime(0);
    prevGearRef.current = 1;
    engineAudio.setProfile(targetTrack.id);
    if (autoStart || isPlayingAudio) {
      engineAudio.setVolume(volume);
      engineAudio.setMuted(isMuted);
      engineAudio.start(targetTrack.id);
      setIsPlayingAudio(true);
    }
  };

  const handleSeek = (value: number) => {
    trackTimeRef.current = value;
    setTrackTime(value);
    const snap = evaluateTrackAtTime(activeTrack, value);
    manualRpmRef.current = snap.rpm;
    prevGearRef.current = snap.gear;
    setTelemetry({
      rpm: isPlayingAudio ? snap.rpm : 0,
      boostPsi: isPlayingAudio ? snap.boostPsi : 0,
      gear: snap.gear,
      decibels: isPlayingAudio ? snap.decibels : 0,
      phaseLabel: isPlayingAudio ? snap.phaseLabel : 'Ready',
    });
  };

  const handleTriggerLaunchCrack = () => {
    if (!isPlayingAudio) {
      engineAudio.setVolume(volume);
      engineAudio.setMuted(isMuted);
      engineAudio.start(activeProfileId);
      setIsPlayingAudio(true);
    }
    trackTimeRef.current = activeTrack.id === 'demon_roar' ? 2.9 : 4.2;
    setTrackTime(trackTimeRef.current);
    engineAudio.triggerExhaustCrack();
  };

  const toggleTheaterPlay = () => {
    const vid = theaterVideoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setReelPlaying(true);
    } else {
      vid.pause();
      setReelPlaying(false);
    }
  };

  const handleSelectReel = (idx: number) => {
    setActiveReelIndex(idx);
    setReelPlaying(true);
  };

  const launchRace = () => {
    setRaceFinished(false);
    setRaceElapsed(0);
    setRaceRunning(true);
  };

  // Tachometer arc math
  const rpmPct = isPlayingAudio ? Math.min(1, telemetry.rpm / activeTrack.redline) : 0;
  const arcTotal = 251;
  const arcOffset = arcTotal - arcTotal * rpmPct;

  // Quarter-mile physics curve
  const laneAProgress = Math.min(100, Math.pow(Math.min(raceElapsed, laneA.quarter) / laneA.quarter, 1.55) * 100);
  const laneBProgress = Math.min(100, Math.pow(Math.min(raceElapsed, laneB.quarter) / laneB.quarter, 1.55) * 100);
  const winnerName =
    laneA.quarter === laneB.quarter
      ? 'Dead Heat'
      : laneA.quarter < laneB.quarter
        ? laneA.name
        : laneB.name;
  const finishGap = Math.abs(laneA.quarter - laneB.quarter).toFixed(2);

  return (
    <div id="sound-simulator" className="space-y-20">
      {/* 1. Multi-Reel SRT Film Theater */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <p className="text-xs font-medium text-[#E11D38] tracking-wide">Motion Gallery</p>
            <h2 className="mt-1 font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
              SRT Track &amp; Street Reels
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                handleSelectReel((activeReelIndex - 1 + SRT_REELS.length) % SRT_REELS.length)
              }
              className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:border-white transition-colors cursor-pointer"
              aria-label="Previous reel"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-xs text-zinc-400 tabular-nums px-2">
              {String(activeReelIndex + 1).padStart(2, '0')} / {String(SRT_REELS.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => handleSelectReel((activeReelIndex + 1) % SRT_REELS.length)}
              className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-white hover:border-white transition-colors cursor-pointer"
              aria-label="Next reel"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-9 relative bg-black border border-white/10 aspect-[16/9] overflow-hidden">
            <video
              key={activeReel.video}
              ref={theaterVideoRef}
              src={activeReel.video}
              poster={activeReel.poster}
              autoPlay
              muted
              loop
              playsInline
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/45 to-transparent pointer-events-none"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white leading-none">
                  {activeReel.title}
                </h3>
                <p className="mt-1.5 text-sm text-zinc-300">{activeReel.subtitle}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={toggleTheaterPlay}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-black/60 hover:bg-black border border-white/25 cursor-pointer"
                >
                  {reelPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {reelPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onOpenConfigurator(
                      activeReel.configureFamily,
                      activeReel.configureTrimId,
                      activeReel.configurePaintId
                    )
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Build Similar
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-2 max-h-[460px] overflow-y-auto pr-1">
            {SRT_REELS.map((reel, idx) => {
              const active = idx === activeReelIndex;
              return (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => handleSelectReel(idx)}
                  className={`flex items-center gap-3 p-2 border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E11D38] bg-[#1A1A1F]'
                      : 'border-white/10 bg-[#121215] hover:border-white/30'
                  }`}
                >
                  <img
                    src={reel.poster}
                    alt={reel.title}
                    referrerPolicy="no-referrer"
                    className="w-20 h-12 object-cover shrink-0 bg-zinc-900"
                  />
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        active ? 'text-white' : 'text-zinc-300'
                      }`}
                    >
                      {reel.title}
                    </p>
                    <p className="font-mono text-[11px] text-zinc-500 tabular-nums mt-0.5">
                      {reel.duration}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Engine & Exhaust Sound Simulator Audio Deck + Drag Strip Comparator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left: Full Audio Player Sound Simulator */}
        <div id="engine-audio-deck" className="lg:col-span-6 scroll-mt-24 border border-white/15 bg-[#121215] srt-grid-bg p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#E11D38]">Audio Simulator</p>
              <h3 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-white leading-none">
                Engine &amp; Exhaust Sound Deck
              </h3>
              <p className="mt-2 text-xs text-zinc-400 max-w-md leading-relaxed">
                Play automated dyno pulls with real-time Web Audio synthesis, scrub any point in
                the run, or hold the throttle for redline.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0 font-mono tabular-nums">
              <p className="text-xs text-zinc-400">Peak SPL</p>
              <p className="text-lg font-semibold text-white">{activeTrack.peakDb} dB</p>
            </div>
          </div>

          {/* Track Selector Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {ENGINE_TRACKS.map((track, idx) => {
              const active = idx === trackIndex;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => selectTrack(idx, isPlayingAudio)}
                  className={`p-3 border text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E11D38] bg-[#E11D38]/15 text-white'
                      : 'border-white/10 bg-black/40 text-zinc-400 hover:text-white hover:border-white/30'
                  }`}
                >
                  <p className="text-xs font-semibold whitespace-nowrap truncate">{track.title}</p>
                  <p className="text-[11px] font-mono tabular-nums text-zinc-400 mt-0.5">
                    {track.horsepower.toLocaleString()} hp · {track.maxBoostPsi} PSI
                  </p>
                </button>
              );
            })}
          </div>

          {/* Live Tachometer + Real-Time Spectrum Analyzer */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center bg-black/45 border border-white/10 p-4 sm:p-5">
            <div className="sm:col-span-5 flex flex-col items-center">
              <div className="relative w-44 h-32">
                <svg viewBox="0 0 200 150" className="w-full h-full overflow-visible">
                  <path
                    d="M 28 128 A 80 80 0 1 1 172 128"
                    fill="none"
                    stroke="#27272A"
                    strokeWidth="12"
                    strokeLinecap="butt"
                  />
                  <path
                    d="M 28 128 A 80 80 0 1 1 172 128"
                    fill="none"
                    stroke={rpmPct > 0.82 ? '#E11D38' : '#FAFAFA'}
                    strokeWidth="12"
                    strokeLinecap="butt"
                    strokeDasharray={arcTotal}
                    strokeDashoffset={arcOffset}
                    style={{ transition: 'stroke-dashoffset 55ms linear, stroke 120ms ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center pt-5">
                  <span className="font-mono text-2xl font-semibold text-white tabular-nums leading-none">
                    {isPlayingAudio ? telemetry.rpm.toLocaleString() : '0'}
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400 mt-1 tabular-nums">
                    RPM · Gear {isPlayingAudio ? telemetry.gear : 'N'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono text-zinc-300 tabular-nums mt-1">
                <span>{telemetry.boostPsi.toFixed(1)} PSI</span>
                <span aria-hidden="true">·</span>
                <span>{isPlayingAudio ? `${telemetry.decibels} dB` : '-- dB'}</span>
              </div>
            </div>

            <div className="sm:col-span-7 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-xs font-semibold text-white">{activeTrack.engineSpec}</p>
                <p className="text-[11px] font-mono text-[#E11D38] whitespace-nowrap">
                  {isPlayingAudio ? telemetry.phaseLabel : 'Ready to Play'}
                </p>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">{activeTrack.description}</p>
              <canvas
                ref={canvasRef}
                width={320}
                height={68}
                className="w-full h-[68px] bg-[#09090B] border border-white/10"
                aria-label="Live engine exhaust audio frequency spectrum"
              />
            </div>
          </div>

          {/* Seek Scrubber & Timestamps */}
          <div className="space-y-1.5">
            <input
              type="range"
              min={0}
              max={activeTrack.durationSec}
              step={0.1}
              value={trackTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              className="w-full dodge-slider cursor-pointer"
              aria-label="Scrub engine audio playback position"
            />
            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 tabular-nums">
              <span>{formatAudioTime(trackTime)}</span>
              <span>{activeTrack.title}</span>
              <span>{formatAudioTime(activeTrack.durationSec)}</span>
            </div>
          </div>

          {/* Complete Audio Player Transport Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => selectTrack(trackIndex - 1, isPlayingAudio)}
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-zinc-200 hover:border-white hover:text-white transition-colors cursor-pointer"
                aria-label="Previous engine track"
              >
                <SkipBack className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={togglePlayAudio}
                className="inline-flex items-center gap-2 px-5 h-10 text-xs sm:text-sm font-semibold bg-[#E11D38] hover:bg-[#B9132B] text-white transition-colors cursor-pointer"
                aria-label={isPlayingAudio ? 'Pause engine audio' : 'Play engine audio'}
              >
                {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlayingAudio ? 'Pause' : 'Play Audio'}
              </button>
              <button
                type="button"
                onClick={() => selectTrack(trackIndex + 1, isPlayingAudio)}
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-zinc-200 hover:border-white hover:text-white transition-colors cursor-pointer"
                aria-label="Next engine track"
              >
                <SkipForward className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsLooping((prev) => !prev)}
                className={`w-10 h-10 inline-flex items-center justify-center border transition-colors cursor-pointer ${
                  isLooping
                    ? 'border-[#E11D38] text-[#E11D38] bg-[#E11D38]/10'
                    : 'border-white/20 text-zinc-400 hover:text-white'
                }`}
                aria-label={isLooping ? 'Disable track loop' : 'Enable track loop'}
                aria-pressed={isLooping}
              >
                <Repeat className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5 min-w-[140px]">
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                className="w-9 h-9 inline-flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="w-4 h-4 text-[#E11D38]" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  const nextVol = Number(e.target.value);
                  setVolume(nextVol);
                  if (nextVol > 0 && isMuted) setIsMuted(false);
                }}
                className="w-24 dodge-slider cursor-pointer"
                aria-label="Audio volume"
              />
            </div>
          </div>

          {/* Interactive Throttle & Exhaust Burst Row */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <button
              type="button"
              onMouseDown={() => {
                if (!isPlayingAudio) togglePlayAudio();
                setRevving(true);
              }}
              onMouseUp={() => setRevving(false)}
              onMouseLeave={() => setRevving(false)}
              onTouchStart={() => {
                if (!isPlayingAudio) togglePlayAudio();
                setRevving(true);
              }}
              onTouchEnd={() => setRevving(false)}
              className={`inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold border transition-colors select-none cursor-pointer ${
                revving
                  ? 'border-[#E11D38] bg-[#E11D38] text-white'
                  : 'border-white/30 bg-white/5 text-white hover:bg-white hover:text-[#09090B]'
              }`}
            >
              <Gauge className="w-4 h-4" />
              {revving ? 'Holding Redline' : 'Hold to Rev'}
            </button>
            <button
              type="button"
              onClick={handleTriggerLaunchCrack}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold border border-white/20 text-zinc-200 hover:border-[#E11D38] hover:text-white transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4 text-[#E11D38]" />
              Exhaust Bark
            </button>
          </div>
        </div>

        {/* Right: Quarter-Mile Head-to-Head Drag Strip Comparator */}
        <div className="lg:col-span-6 border border-white/10 bg-[#121215] p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#E11D38]">Drag Strip Telemetry</p>
              <h3 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-white leading-none">
                Quarter-Mile Launch Comparator
              </h3>
              <p className="mt-2 text-xs text-zinc-400">
                Compare factory 1,320-foot acceleration between any two Dodge models.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={launchRace}
                disabled={raceRunning}
                className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#E11D38] hover:bg-[#B9132B] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {raceRunning ? 'Running...' : 'Launch Pass'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRaceRunning(false);
                  setRaceElapsed(0);
                  setRaceFinished(false);
                }}
                className="w-10 h-10 inline-flex items-center justify-center border border-white/20 text-zinc-300 hover:text-white cursor-pointer"
                aria-label="Reset launch simulation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="lane-a-select" className="block text-xs text-zinc-400 mb-1.5">
                Left Lane
              </label>
              <select
                id="lane-a-select"
                value={laneAId}
                onChange={(e) => {
                  setLaneAId(e.target.value);
                  setRaceRunning(false);
                  setRaceElapsed(0);
                  setRaceFinished(false);
                }}
                className="w-full px-3 py-2.5 text-sm bg-[#09090B] border border-white/20 text-white focus:outline-none focus:border-[#E11D38]"
              >
                {DRAG_CANDIDATES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.quarter}s)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="lane-b-select" className="block text-xs text-zinc-400 mb-1.5">
                Right Lane
              </label>
              <select
                id="lane-b-select"
                value={laneBId}
                onChange={(e) => {
                  setLaneBId(e.target.value);
                  setRaceRunning(false);
                  setRaceElapsed(0);
                  setRaceFinished(false);
                }}
                className="w-full px-3 py-2.5 text-sm bg-[#09090B] border border-white/20 text-white focus:outline-none focus:border-[#E11D38]"
              >
                {DRAG_CANDIDATES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.quarter}s)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-6 pt-2">
            {[
              { car: laneA, progress: laneAProgress, label: 'Left Lane' },
              { car: laneB, progress: laneBProgress, label: 'Right Lane' },
            ].map(({ car, progress, label }) => {
              const finished = raceElapsed >= car.quarter;
              const liveTime = Math.min(raceElapsed, car.quarter);
              const liveSpeed = finished
                ? car.trap
                : Math.pow(progress / 100, 0.55) * car.trap;

              return (
                <div key={label} className="space-y-2">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={car.image}
                        alt={car.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-9 object-contain bg-[#F4F4F5] shrink-0"
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">{car.name}</p>
                        <p className="text-[11px] text-zinc-400">{label}</p>
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <p className="text-sm font-semibold text-white">
                        {liveTime.toFixed(2)} s
                      </p>
                      <p className="text-[11px] text-zinc-400">{liveSpeed.toFixed(1)} mph</p>
                    </div>
                  </div>
                  <div className="relative h-3 w-full bg-[#09090B] border border-white/15 overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: car.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
            <span className="text-zinc-400">Distance: 1,320 ft (1/4 Mile)</span>
            {raceFinished ? (
              <span className="text-white font-semibold">
                Winner: {winnerName} ({finishGap} s margin)
              </span>
            ) : (
              <span className="text-zinc-400">Clock: {raceElapsed.toFixed(2)} s</span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
