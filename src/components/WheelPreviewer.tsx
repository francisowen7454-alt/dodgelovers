import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import type { WheelOption } from '../types/dodge';

export interface WheelFinishOption {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  rimLip: string;
}

export interface CaliperColorOption {
  id: string;
  label: string;
  hex: string;
}

export const WHEEL_FINISHES: WheelFinishOption[] = [
  { id: 'factory', label: 'Factory Spec', primary: '#2D2F36', secondary: '#17181C', rimLip: '#A1A1AA' },
  { id: 'gloss-black', label: 'Gloss Black', primary: '#18181B', secondary: '#09090B', rimLip: '#3F3F46' },
  { id: 'satin-bronze', label: 'Satin Bronze', primary: '#9C7248', secondary: '#5E4327', rimLip: '#C79C6D' },
  { id: 'brushed-silver', label: 'Brushed Silver', primary: '#D4D4D8', secondary: '#71717A', rimLip: '#F4F4F5' },
  { id: 'gunmetal', label: 'Gunmetal Gray', primary: '#52525B', secondary: '#27272A', rimLip: '#9CA3AF' },
];

export const CALIPER_COLORS: CaliperColorOption[] = [
  { id: 'crimson', label: 'SRT Crimson', hex: '#E11D38' },
  { id: 'yellow', label: 'Brembo Yellow', hex: '#EAB308' },
  { id: 'gunmetal', label: 'Titanium Gray', hex: '#71717A' },
  { id: 'black', label: 'Stealth Black', hex: '#27272A' },
  { id: 'copper', label: 'Copper Bronze', hex: '#B45309' },
];

function getDefaultFinishForWheel(wheelId: string): WheelFinishOption {
  if (wheelId === 'cw-brass') return WHEEL_FINISHES[2];
  if (wheelId === 'w-drag-pack') return WHEEL_FINISHES[1];
  if (wheelId === 'w-carbon-fiber') return WHEEL_FINISHES[4];
  if (wheelId === 'vw-venom') return WHEEL_FINISHES[3];
  return WHEEL_FINISHES[0];
}

function getSpokePattern(wheelId: string): 'y-split' | 'directional' | 'beadlock' | 'carbon-mesh' | 'star-5' | 'multi-10' {
  if (wheelId.includes('drag')) return 'beadlock';
  if (wheelId.includes('carbon-fiber')) return 'carbon-mesh';
  if (wheelId.includes('warpspeed') || wheelId.includes('satin-carbon')) return 'directional';
  if (wheelId.includes('brass') || wheelId.includes('venom')) return 'star-5';
  if (wheelId.includes('acr') || wheelId.includes('lightsout')) return 'multi-10';
  return 'y-split';
}

interface WheelGraphicProps {
  wheelId: string;
  finish: WheelFinishOption;
  caliperHex: string;
  size?: number;
  spinning?: boolean;
  rotationDeg?: number;
}

export function WheelGraphic({
  wheelId,
  finish,
  caliperHex,
  size = 240,
  spinning = false,
  rotationDeg = 0,
}: WheelGraphicProps) {
  const pattern = getSpokePattern(wheelId);
  const isDrag = pattern === 'beadlock';
  const tireInnerRadius = isDrag ? 66 : 75;
  const rimOuter = isDrag ? 65 : 74;
  const spokeAngles =
    pattern === 'multi-10'
      ? [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]
      : pattern === 'directional'
        ? [0, 36, 72, 108, 144, 180, 216, 252, 288, 324]
        : [0, 72, 144, 216, 288];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      className="select-none shrink-0"
      aria-label={`Custom wheel preview: ${wheelId}`}
    >
      <defs>
        <radialGradient id={`tireGrad-${wheelId}`} cx="50%" cy="45%" r="55%">
          <stop offset="62%" stopColor="#18181B" />
          <stop offset="86%" stopColor="#111113" />
          <stop offset="100%" stopColor="#09090B" />
        </radialGradient>
        <radialGradient id={`rotorGrad-${wheelId}`} cx="50%" cy="50%" r="50%">
          <stop offset="28%" stopColor="#52525B" />
          <stop offset="64%" stopColor="#A1A1AA" />
          <stop offset="88%" stopColor="#71717A" />
          <stop offset="100%" stopColor="#3F3F46" />
        </radialGradient>
        <linearGradient id={`spokeGrad-${wheelId}-${finish.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={finish.rimLip} />
          <stop offset="45%" stopColor={finish.primary} />
          <stop offset="100%" stopColor={finish.secondary} />
        </linearGradient>
      </defs>

      {/* Outer rubber tire */}
      <circle cx="110" cy="110" r="102" fill={`url(#tireGrad-${wheelId})`} />
      {/* Tire sidewall rib */}
      <circle
        cx="110"
        cy="110"
        r={isDrag ? 84 : 89}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={isDrag ? 2.5 : 1.5}
      />
      {/* Subtle tire lettering arc on Drag Pack */}
      {isDrag && (
        <text
          x="110"
          y="29"
          textAnchor="middle"
          fill="#E4E4E7"
          fontSize="7"
          fontWeight="700"
          letterSpacing="1.6"
        >
          ET STREET R
        </text>
      )}
      {isDrag && (
        <text
          x="110"
          y="196"
          textAnchor="middle"
          fill="#A1A1AA"
          fontSize="6.5"
          fontWeight="700"
          letterSpacing="1.4"
        >
          315/50R17
        </text>
      )}

      {/* Deep inner barrel */}
      <circle cx="110" cy="110" r={tireInnerRadius} fill="#09090B" />

      {/* Slotted Brembo rotor (rotates with wheel) */}
      <g
        style={{
          transformOrigin: '110px 110px',
          transform: `rotate(${rotationDeg}deg)`,
          transition: spinning ? 'none' : 'transform 250ms ease-out',
        }}
      >
        <circle
          cx="110"
          cy="110"
          r={isDrag ? 46 : 52}
          fill={`url(#rotorGrad-${wheelId})`}
          stroke="#27272A"
          strokeWidth="2"
        />
        {/* Rotor cooling slots */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
          <line
            key={ang}
            x1="110"
            y1={isDrag ? 70 : 64}
            x2="117"
            y2={isDrag ? 84 : 80}
            stroke="rgba(9,9,11,0.55)"
            strokeWidth="1.6"
            transform={`rotate(${ang} 110 110)`}
          />
        ))}
        {/* Rotor aluminum hat */}
        <circle cx="110" cy="110" r="24" fill="#1F2024" stroke="#3F3F46" strokeWidth="1" />
      </g>

      {/* Fixed 6-piston Brembo Brake Caliper */}
      <g>
        <path
          d="M 140 72 C 156 88 159 124 146 144 L 132 135 C 141 120 139 95 129 82 Z"
          fill={caliperHex}
          stroke="rgba(0,0,0,0.55)"
          strokeWidth="1.5"
        />
        <text
          x="146"
          y="112"
          fill="#FFFFFF"
          fontSize="5.2"
          fontWeight="700"
          textAnchor="middle"
          letterSpacing="0.8"
          transform="rotate(90 146 112)"
        >
          BREMBO
        </text>
      </g>

      {/* Spinning Rim & Spokes */}
      <g
        style={{
          transformOrigin: '110px 110px',
          transform: `rotate(${rotationDeg}deg)`,
          transition: spinning ? 'none' : 'transform 250ms ease-out',
        }}
      >
        {/* Outer rim lip */}
        <circle
          cx="110"
          cy="110"
          r={rimOuter}
          fill="none"
          stroke={finish.rimLip}
          strokeWidth={isDrag ? 5.5 : 3.5}
        />

        {/* Beadlock rivets for Drag Pack */}
        {isDrag &&
          Array.from({ length: 16 }).map((_, i) => (
            <circle
              key={i}
              cx="110"
              cy={110 - rimOuter}
              r="1.9"
              fill="#E4E4E7"
              transform={`rotate(${i * 22.5} 110 110)`}
            />
          ))}

        {/* Spoke geometry per wheel style */}
        {pattern === 'y-split' &&
          spokeAngles.map((ang) => (
            <g key={ang} transform={`rotate(${ang} 110 110)`}>
              <path
                d="M 103 95 L 92 40 L 100 38 L 110 83 L 120 38 L 128 40 L 117 95 Z"
                fill={`url(#spokeGrad-${wheelId}-${finish.id})`}
                stroke="rgba(0,0,0,0.35)"
                strokeWidth="0.8"
              />
            </g>
          ))}

        {pattern === 'star-5' &&
          spokeAngles.map((ang) => (
            <g key={ang} transform={`rotate(${ang} 110 110)`}>
              <path
                d="M 104 96 L 97 38 L 105 37 L 110 84 L 115 37 L 123 38 L 116 96 Z"
                fill={`url(#spokeGrad-${wheelId}-${finish.id})`}
                stroke="rgba(0,0,0,0.3)"
                strokeWidth="0.8"
              />
            </g>
          ))}

        {pattern === 'directional' &&
          spokeAngles.map((ang) => (
            <g key={ang} transform={`rotate(${ang} 110 110)`}>
              <path
                d="M 107 95 L 122 39 L 130 41 L 113 96 Z"
                fill={`url(#spokeGrad-${wheelId}-${finish.id})`}
                stroke="rgba(0,0,0,0.28)"
                strokeWidth="0.7"
              />
            </g>
          ))}

        {pattern === 'multi-10' &&
          spokeAngles.map((ang) => (
            <g key={ang} transform={`rotate(${ang} 110 110)`}>
              <rect
                x="107.2"
                y="37"
                width="5.6"
                height="59"
                rx="1.5"
                fill={`url(#spokeGrad-${wheelId}-${finish.id})`}
                stroke="rgba(0,0,0,0.28)"
                strokeWidth="0.6"
              />
            </g>
          ))}

        {pattern === 'carbon-mesh' &&
          spokeAngles.map((ang) => (
            <g key={ang} transform={`rotate(${ang} 110 110)`}>
              <path
                d="M 101 97 L 85 40 L 94 37 L 110 78 L 126 37 L 135 40 L 119 97 Z"
                fill={`url(#spokeGrad-${wheelId}-${finish.id})`}
                stroke={finish.rimLip}
                strokeWidth="0.65"
              />
              <line
                x1="110"
                y1="96"
                x2="110"
                y2="37"
                stroke="#09090B"
                strokeWidth="2.4"
              />
            </g>
          ))}

        {pattern === 'beadlock' &&
          spokeAngles.map((ang) => (
            <g key={ang} transform={`rotate(${ang} 110 110)`}>
              <path
                d="M 102 96 L 94 47 L 126 47 L 118 96 Z"
                fill={`url(#spokeGrad-${wheelId}-${finish.id})`}
                stroke="rgba(0,0,0,0.45)"
                strokeWidth="0.9"
              />
              <rect x="106.5" y="54" width="7" height="24" rx="2" fill="#09090B" />
            </g>
          ))}

        {/* Lug nuts */}
        {[0, 72, 144, 216, 288].map((ang) => (
          <circle
            key={ang}
            cx="110"
            cy="92"
            r="2.9"
            fill="#E4E4E7"
            stroke="#09090B"
            strokeWidth="0.8"
            transform={`rotate(${ang} 110 110)`}
          />
        ))}

        {/* Center cap */}
        <circle cx="110" cy="110" r="12.5" fill="#09090B" stroke={finish.rimLip} strokeWidth="1.4" />
        <path d="M 104 114 L 109 106 L 112 106 L 107 114 Z" fill="#E11D38" />
        <path d="M 110 114 L 115 106 L 118 106 L 113 114 Z" fill="#E11D38" />
      </g>
    </svg>
  );
}

interface WheelPreviewerProps {
  wheel: WheelOption;
  paintHex: string;
  paintName: string;
  finishId: string;
  caliperId: string;
  onChangeFinish: (id: string) => void;
  onChangeCaliper: (id: string) => void;
  compact?: boolean;
}

export function WheelPreviewer({
  wheel,
  paintHex,
  paintName,
  finishId,
  caliperId,
  onChangeFinish,
  onChangeCaliper,
  compact = false,
}: WheelPreviewerProps) {
  const [spinning, setSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);

  const selectedFinish =
    finishId === 'factory'
      ? getDefaultFinishForWheel(wheel.id)
      : WHEEL_FINISHES.find((f) => f.id === finishId) ?? getDefaultFinishForWheel(wheel.id);
  const selectedCaliper =
    CALIPER_COLORS.find((c) => c.id === caliperId) ?? CALIPER_COLORS[0];

  useEffect(() => {
    if (!spinning) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setRotationDeg((prev) => (prev + dt * 210) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [spinning]);

  return (
    <div
      className={`w-full ${
        compact ? 'p-4' : 'p-6 sm:p-8'
      } flex flex-col md:flex-row items-center gap-6 md:gap-10 bg-[#0D0D10] relative overflow-hidden`}
    >
      {/* Painted Fender Arch Backdrop synced to active exterior paint */}
      <div
        className="relative flex items-center justify-center shrink-0 p-5 border border-white/10"
        style={{
          background: `radial-gradient(circle at 50% 0%, ${paintHex}55 0%, #121215 62%, #09090B 100%)`,
        }}
      >
        <WheelGraphic
          wheelId={wheel.id}
          finish={selectedFinish}
          caliperHex={selectedCaliper.hex}
          size={compact ? 170 : 230}
          spinning={spinning}
          rotationDeg={rotationDeg}
        />
      </div>

      {/* Dynamic Wheel & Brake Controls */}
      <div className="flex-1 w-full space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#E11D38]">
              Dynamic Wheel Preview · {paintName}
            </p>
            <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {wheel.name}
            </h3>
            <p className="mt-1 text-xs font-mono text-zinc-400 tabular-nums">
              {wheel.size} · {wheel.note}
              {wheel.weightDelta !== 0 ? ` · ${wheel.weightDelta} lb unsprung` : ' · Standard mass'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSpinning((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-white/25 text-white hover:border-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {spinning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {spinning ? 'Stop Spin' : 'Spin Wheel'}
          </button>
        </div>

        {/* Finish Swatches */}
        <div>
          <p className="text-xs text-zinc-400 mb-2">
            Alloy Finish: <span className="text-white font-medium">{selectedFinish.label}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {WHEEL_FINISHES.map((fin) => {
              const active = finishId === fin.id;
              return (
                <button
                  key={fin.id}
                  type="button"
                  onClick={() => onChangeFinish(fin.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E11D38] bg-[#E11D38]/15 text-white'
                      : 'border-white/15 bg-black/40 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/30"
                    style={{ backgroundColor: fin.primary }}
                    aria-hidden="true"
                  />
                  {fin.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Brembo Brake Caliper Swatches */}
        <div>
          <p className="text-xs text-zinc-400 mb-2">
            Brembo Caliper: <span className="text-white font-medium">{selectedCaliper.label}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {CALIPER_COLORS.map((cal) => {
              const active = caliperId === cal.id;
              return (
                <button
                  key={cal.id}
                  type="button"
                  onClick={() => onChangeCaliper(cal.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'border-[#E11D38] bg-[#E11D38]/15 text-white'
                      : 'border-white/15 bg-black/40 text-zinc-400 hover:text-white'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/30"
                    style={{ backgroundColor: cal.hex }}
                    aria-hidden="true"
                  />
                  {cal.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
