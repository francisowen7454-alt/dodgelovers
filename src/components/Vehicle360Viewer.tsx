import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MoveHorizontal,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PaintOption, WheelOption } from '../types/dodge';
import {
  CALIPER_COLORS,
  WHEEL_FINISHES,
  WheelGraphic,
  WheelPreviewer,
} from './WheelPreviewer';

type StageMode = 'turntable' | 'wheel' | 'gallery';

const ANGLE_PRESETS = [
  { label: 'Front 3/4', angle: 0 },
  { label: 'Side', angle: 65 },
  { label: 'Rear 3/4', angle: 145 },
  { label: 'Opposite', angle: 215 },
];

interface Vehicle360ViewerProps {
  vehicleName: string;
  paint: PaintOption;
  allPaints: PaintOption[];
  wheel: WheelOption;
  wheelFinishId: string;
  caliperId: string;
  onSelectPaint: (paintId: string) => void;
  onChangeWheelFinish: (id: string) => void;
  onChangeCaliper: (id: string) => void;
}

export function Vehicle360Viewer({
  vehicleName,
  paint,
  allPaints,
  wheel,
  wheelFinishId,
  caliperId,
  onSelectPaint,
  onChangeWheelFinish,
  onChangeCaliper,
}: Vehicle360ViewerProps) {
  const [stageMode, setStageMode] = useState<StageMode>('turntable');
  const [angle, setAngle] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const lastMoveXRef = useRef(0);
  const lastMoveTimeRef = useRef(0);

  // Smooth auto-spin turntable
  useEffect(() => {
    if (!autoSpin || stageMode !== 'turntable') return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setAngle((prev) => (prev + dt * 36) % 360);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin, stageMode]);

  // Subtle drag momentum coasting
  useEffect(() => {
    if (isDragging || autoSpin || Math.abs(velocityRef.current) < 0.05) return;
    let rafId = 0;
    const coast = () => {
      velocityRef.current *= 0.92;
      setAngle((prev) => ((prev + velocityRef.current) % 360 + 360) % 360);
      if (Math.abs(velocityRef.current) >= 0.08) {
        rafId = requestAnimationFrame(coast);
      }
    };
    rafId = requestAnimationFrame(coast);
    return () => cancelAnimationFrame(rafId);
  }, [isDragging, autoSpin]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stageMode !== 'turntable') return;
    setAutoSpin(false);
    setIsDragging(true);
    velocityRef.current = 0;
    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = angle;
    lastMoveXRef.current = e.clientX;
    lastMoveTimeRef.current = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || stageMode !== 'turntable') return;
    const dx = e.clientX - dragStartXRef.current;
    const nextAngle = ((dragStartAngleRef.current + dx * 0.55) % 360 + 360) % 360;
    setAngle(nextAngle);

    const now = performance.now();
    const dt = Math.max(8, now - lastMoveTimeRef.current);
    velocityRef.current = ((e.clientX - lastMoveXRef.current) * 0.55 * 16) / dt;
    lastMoveXRef.current = e.clientX;
    lastMoveTimeRef.current = now;
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Convert 0..360 angle into continuous 3D turntable perspective without clipping
  const norm = ((angle % 360) + 360) % 360;
  const rad = (norm * Math.PI) / 180;
  // Flip smoothly across the 90 / 270 deg meridian so opposite side view looks authentic
  const facingOpposite = norm > 90 && norm < 270;
  const yawRaw = Math.sin(rad); // -1 .. 1
  const rotateYDeg = yawRaw * 24;
  const depthScale = 0.94 + Math.abs(Math.cos(rad)) * 0.06;
  const horizontalShift = yawRaw * -14;
  const shadowSkew = yawRaw * 16;
  const lightSheenX = 50 + yawRaw * 45;
  const finalScale = zoomed ? 1.24 * depthScale : depthScale;

  const activeWheelFinish =
    WHEEL_FINISHES.find((f) => f.id === wheelFinishId) ?? WHEEL_FINISHES[0];
  const activeCaliper =
    CALIPER_COLORS.find((c) => c.id === caliperId) ?? CALIPER_COLORS[0];

  return (
    <div className="bg-[#121215]">
      {/* Stage Mode Switcher Toolbar */}
      <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0D0D10] flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 bg-black/60 border border-white/10"
          role="tablist"
          aria-label="Vehicle viewer mode"
        >
          {[
            { id: 'turntable' as StageMode, label: '360° Studio' },
            { id: 'wheel' as StageMode, label: 'Close-Up Wheel' },
            { id: 'gallery' as StageMode, label: 'Color Gallery' },
          ].map((tab) => {
            const active = stageMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStageMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active ? 'bg-[#E11D38] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {stageMode === 'turntable' && (
          <div className="flex items-center gap-2 text-xs font-mono text-zinc-300 tabular-nums">
            <MoveHorizontal className="w-3.5 h-3.5 text-[#E11D38]" />
            <span>Drag to rotate · {Math.round(norm)}°</span>
          </div>
        )}
      </div>

      {/* Mode 1: Interactive 360° Studio Turntable */}
      {stageMode === 'turntable' && (
        <div>
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`relative bg-[#F4F4F5] overflow-hidden select-none touch-none aspect-[16/9] flex items-center justify-center ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ perspective: '1200px' }}
          >
            {/* Dynamic Studio Overhead Key-Light Sheen */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-200"
              style={{
                background: `radial-gradient(ellipse 60% 45% at ${lightSheenX}% 28%, rgba(255,255,255,0.65) 0%, rgba(244,244,245,0) 75%)`,
              }}
              aria-hidden="true"
            />

            {/* Precision 360° Turntable Plinth Ring SVG */}
            <svg
              viewBox="0 0 600 110"
              className="absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[82%] max-w-[580px] pointer-events-none"
              aria-hidden="true"
            >
              <ellipse
                cx="300"
                cy="55"
                rx="265"
                ry="34"
                fill="none"
                stroke="#D4D4D8"
                strokeWidth="1.5"
              />
              <ellipse
                cx="300"
                cy="55"
                rx="238"
                ry="27"
                fill="none"
                stroke="#A1A1AA"
                strokeWidth="1"
                strokeDasharray="6 8"
                style={{
                  transformOrigin: '300px 55px',
                  strokeDashoffset: `${norm * 1.4}`,
                }}
              />
              {/* Angle tick indicator orbiting the plinth */}
              <circle
                cx={300 + Math.cos(rad - Math.PI / 2) * 265}
                cy={55 + Math.sin(rad - Math.PI / 2) * 34}
                r="5"
                fill="#E11D38"
              />
              {/* Ground shadow underneath vehicle */}
              <ellipse
                cx={300 + shadowSkew}
                cy="56"
                rx="185"
                ry="16"
                fill="rgba(9,9,11,0.12)"
              />
            </svg>

            {/* 3D Rotated Car Studio Render */}
            <div
              className="relative z-10 w-[88%] h-[82%] flex items-center justify-center pointer-events-none"
              style={{
                transform: `translateX(${horizontalShift}px) rotateY(${rotateYDeg}deg) scale(${finalScale}) scaleX(${
                  facingOpposite ? -1 : 1
                })`,
                transformStyle: 'preserve-3d',
                transition: isDragging ? 'none' : 'transform 160ms ease-out',
              }}
            >
              <img
                key={paint.image}
                src={paint.image}
                alt={`${vehicleName} in ${paint.name} at ${Math.round(norm)} degrees`}
                referrerPolicy="no-referrer"
                draggable={false}
                className="w-full h-full object-contain drop-shadow-sm"
              />
            </div>

            {/* Live Compact Selected Wheel Inset Badge (Bottom Right) */}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setStageMode('wheel')}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-2.5 p-2 bg-[#09090B]/92 border border-white/20 hover:border-[#E11D38] text-left transition-colors cursor-pointer"
              aria-label="Inspect custom wheel close-up"
            >
              <WheelGraphic
                wheelId={wheel.id}
                finish={activeWheelFinish}
                caliperHex={activeCaliper.hex}
                size={46}
              />
              <div className="hidden sm:block pr-1.5">
                <p className="text-[11px] font-semibold text-white whitespace-nowrap leading-tight">
                  {wheel.name.replace(/^20"|18"|19"\s*/, '').slice(0, 18)}
                </p>
                <p className="text-[10px] text-[#E11D38] font-medium mt-0.5">
                  Customize wheel
                </p>
              </div>
            </button>

            {/* Camera Angle Readout (Top Left) */}
            <div className="absolute top-3 left-3 z-20 px-2.5 py-1 bg-[#09090B]/85 text-[11px] font-mono text-white tabular-nums pointer-events-none">
              {facingOpposite ? 'Starboard View' : 'Port View'} · {Math.round(norm)}°
            </div>
          </div>

          {/* Interactive 360° Scrubber & Presets Bar */}
          <div className="p-4 sm:px-6 border-t border-white/10 bg-[#0D0D10] space-y-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  setAngle((prev) => ((prev - 45) % 360 + 360) % 360);
                }}
                className="w-9 h-9 inline-flex items-center justify-center border border-white/20 text-zinc-200 hover:border-white hover:text-white shrink-0 cursor-pointer"
                aria-label="Rotate left 45 degrees"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={Math.round(norm)}
                onChange={(e) => {
                  setAutoSpin(false);
                  setAngle(Number(e.target.value));
                }}
                className="flex-1 dodge-slider cursor-pointer"
                aria-label="360 degree vehicle rotation angle"
              />

              <button
                type="button"
                onClick={() => {
                  setAutoSpin(false);
                  setAngle((prev) => (prev + 45) % 360);
                }}
                className="w-9 h-9 inline-flex items-center justify-center border border-white/20 text-zinc-200 hover:border-white hover:text-white shrink-0 cursor-pointer"
                aria-label="Rotate right 45 degrees"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {ANGLE_PRESETS.map((preset) => {
                  const isNear = Math.abs(((norm - preset.angle + 540) % 360) - 180) < 18;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setAutoSpin(false);
                        setAngle(preset.angle);
                      }}
                      className={`px-3 py-1.5 text-[11px] font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        isNear
                          ? 'border-[#E11D38] bg-[#E11D38] text-white'
                          : 'border-white/15 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                    autoSpin
                      ? 'border-[#E11D38] bg-[#E11D38]/15 text-white'
                      : 'border-white/20 text-zinc-300 hover:text-white'
                  }`}
                >
                  {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {autoSpin ? 'Stop Spin' : 'Auto 360°'}
                </button>
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center justify-center w-8 h-8 border border-white/20 text-zinc-300 hover:text-white cursor-pointer"
                  aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                >
                  {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoSpin(false);
                    setZoomed(false);
                    setAngle(0);
                  }}
                  className="inline-flex items-center justify-center w-8 h-8 border border-white/20 text-zinc-300 hover:text-white cursor-pointer"
                  aria-label="Reset camera angle"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mode 2: Dynamic Macro Custom Wheel Previewer */}
      {stageMode === 'wheel' && (
        <WheelPreviewer
          wheel={wheel}
          paintHex={paint.hex}
          paintName={paint.name}
          finishId={wheelFinishId}
          caliperId={caliperId}
          onChangeFinish={onChangeWheelFinish}
          onChangeCaliper={onChangeCaliper}
        />
      )}

      {/* Mode 3: Multi-Paint Studio Comparison Gallery */}
      {stageMode === 'gallery' && (
        <div className="p-5 bg-[#0D0D10] grid grid-cols-2 sm:grid-cols-3 gap-3">
          {allPaints.map((item) => {
            const active = item.id === paint.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPaint(item.id);
                  setStageMode('turntable');
                }}
                className={`group border text-left transition-colors overflow-hidden cursor-pointer ${
                  active ? 'border-[#E11D38]' : 'border-white/10 hover:border-white/40'
                }`}
              >
                <div className="bg-[#F4F4F5] aspect-[16/10] p-2 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.image}
                    alt={`${vehicleName} in ${item.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                  />
                </div>
                <div className="px-3 py-2 bg-[#121215] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white truncate">{item.name}</span>
                  <span
                    className="w-3 h-3 rounded-full border border-white/25 shrink-0"
                    style={{ backgroundColor: item.hex }}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
