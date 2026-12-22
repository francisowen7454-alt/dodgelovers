export type EngineProfileId = 'supercharged_v8' | 'hellcat_whine' | 'demon_roar';

export interface EngineTrackMeta {
  id: EngineProfileId;
  title: string;
  shortName: string;
  engineSpec: string;
  description: string;
  durationSec: number;
  redline: number;
  idleRpm: number;
  maxBoostPsi: number;
  horsepower: number;
  peakDb: number;
}

export const ENGINE_TRACKS: EngineTrackMeta[] = [
  {
    id: 'supercharged_v8',
    title: 'Supercharged V8',
    shortName: 'Supercharged V8',
    engineSpec: '6.2L Cross-Plane HEMI V8',
    description: 'Deep lopey idle, rolling header bark, and progressive twin-screw pull through third gear.',
    durationSec: 12,
    redline: 6200,
    idleRpm: 790,
    maxBoostPsi: 11.6,
    horsepower: 717,
    peakDb: 108,
  },
  {
    id: 'hellcat_whine',
    title: 'Hellcat Whine',
    shortName: 'Hellcat Whine',
    engineSpec: '6.2L HO · 2.4L IHI Blower',
    description: 'Signature piercing supercharger shriek, intake bypass air rush, and crisp throttle lift-off.',
    durationSec: 12,
    redline: 6400,
    idleRpm: 820,
    maxBoostPsi: 14.5,
    horsepower: 797,
    peakDb: 114,
  },
  {
    id: 'demon_roar',
    title: 'Demon Launch Roar',
    shortName: 'Demon Launch Roar',
    engineSpec: '6.2L E85 · 3.0L Blower',
    description: 'Transbrake stall build-up, violent launch exhaust crack, and rapid 8-speed upshift cuts.',
    durationSec: 12,
    redline: 6500,
    idleRpm: 760,
    maxBoostPsi: 21.3,
    horsepower: 1025,
    peakDb: 121,
  },
];

export interface TrackTelemetryFrame {
  rpm: number;
  throttle: number;
  boostPsi: number;
  gear: number;
  decibels: number;
  phaseLabel: string;
}

/**
 * Generates an authentic RPM, throttle, boost, and gear envelope for any timestamp
 * within a track's 12-second audio sequence.
 */
export function evaluateTrackAtTime(
  track: EngineTrackMeta,
  elapsedSec: number
): TrackTelemetryFrame {
  const t = Math.max(0, Math.min(track.durationSec, elapsedSec));
  const { idleRpm, redline, maxBoostPsi } = track;
  let rpm = idleRpm;
  let throttle = 0;
  let gear = 1;
  let phaseLabel = 'Idle';

  if (track.id === 'supercharged_v8') {
    if (t < 1.6) {
      rpm = idleRpm + Math.sin(t * 24) * 32;
      throttle = 0.04;
      phaseLabel = 'Cold Idle';
    } else if (t < 3.0) {
      const p = (t - 1.6) / 1.4;
      const bell = Math.sin(p * Math.PI);
      rpm = idleRpm + bell * 2650;
      throttle = bell * 0.65;
      phaseLabel = 'Throttle Blip';
    } else if (t < 4.0) {
      rpm = idleRpm + 260 * Math.exp(-(t - 3.0) * 3);
      throttle = 0.08;
      phaseLabel = 'Settling';
    } else if (t < 6.4) {
      const p = (t - 4.0) / 2.4;
      rpm = idleRpm + Math.pow(p, 0.85) * (redline - idleRpm - 180);
      throttle = 0.92;
      gear = 1;
      phaseLabel = '1st Gear Pull';
    } else if (t < 8.6) {
      const p = (t - 6.4) / 2.2;
      rpm = 4050 + Math.pow(p, 0.9) * (redline - 4050 - 80);
      throttle = 0.96;
      gear = 2;
      phaseLabel = '2nd Gear Pull';
    } else if (t < 10.6) {
      const p = (t - 8.6) / 2.0;
      rpm = 4350 + p * 1450;
      throttle = 0.88;
      gear = 3;
      phaseLabel = '3rd Gear Overdrive';
    } else {
      const p = (t - 10.6) / 1.4;
      rpm = 5800 * Math.pow(1 - p, 1.35) + idleRpm * p;
      throttle = 0.03;
      gear = 3;
      phaseLabel = 'Exhaust Decel';
    }
  } else if (track.id === 'hellcat_whine') {
    if (t < 1.2) {
      rpm = idleRpm + Math.sin(t * 28) * 26;
      throttle = 0.05;
      phaseLabel = 'Idle';
    } else if (t < 3.4) {
      const p = (t - 1.2) / 2.2;
      const bell = Math.pow(Math.sin(p * Math.PI), 0.75);
      rpm = idleRpm + bell * (redline - idleRpm - 550);
      throttle = bell * 0.92;
      phaseLabel = 'Blower Sweep';
    } else if (t < 4.5) {
      const p = (t - 3.4) / 1.1;
      rpm = idleRpm + 2100 * Math.exp(-p * 2.8);
      throttle = 0.04;
      phaseLabel = 'Bypass Valve Blow-Off';
    } else if (t < 7.5) {
      const p = (t - 4.5) / 3.0;
      rpm = idleRpm + Math.pow(p, 0.78) * (redline - idleRpm);
      throttle = 1.0;
      gear = 2;
      phaseLabel = 'Full Boost Whine';
    } else if (t < 9.7) {
      const p = (t - 7.5) / 2.2;
      rpm = 4450 + p * (redline - 4450 - 60);
      throttle = 1.0;
      gear = 3;
      phaseLabel = 'High-RPM Scream';
    } else {
      const p = (t - 9.7) / 2.3;
      rpm = 6300 * Math.pow(1 - p, 1.5) + idleRpm * p;
      throttle = 0.02;
      gear = 3;
      phaseLabel = 'Spool Down';
    }
  } else {
    // Demon Launch Roar: transbrake stall -> launch crack -> 3 rapid shifts
    if (t < 1.3) {
      rpm = idleRpm + Math.sin(t * 20) * 45;
      throttle = 0.06;
      phaseLabel = 'Pre-Stage';
    } else if (t < 3.0) {
      const p = (t - 1.3) / 1.7;
      rpm = 2000 + p * 1150 + Math.sin(t * 48) * 90;
      throttle = 0.85;
      gear = 1;
      phaseLabel = 'Transbrake Stall';
    } else if (t < 4.9) {
      const p = (t - 3.0) / 1.9;
      rpm = 3150 + Math.pow(p, 0.55) * (redline - 3150);
      throttle = 1.0;
      gear = 1;
      phaseLabel = 'Drag Radial Launch';
    } else if (t < 6.8) {
      const p = (t - 4.9) / 1.9;
      rpm = 4650 + Math.pow(p, 0.72) * (redline - 4650);
      throttle = 1.0;
      gear = 2;
      phaseLabel = '1–2 Torque Shift';
    } else if (t < 8.8) {
      const p = (t - 6.8) / 2.0;
      rpm = 4900 + Math.pow(p, 0.78) * (redline - 4900);
      throttle = 1.0;
      gear = 3;
      phaseLabel = '2–3 Strip Charge';
    } else if (t < 10.4) {
      const p = (t - 8.8) / 1.6;
      rpm = 5150 + p * (redline - 5150);
      throttle = 1.0;
      gear = 4;
      phaseLabel = 'Quarter-Mile Trap';
    } else {
      const p = (t - 10.4) / 1.6;
      rpm = 6400 * Math.pow(1 - p, 1.45) + idleRpm * p;
      throttle = 0.02;
      gear = 4;
      phaseLabel = 'Parachute Decel';
    }
  }

  const ratio = Math.max(0, Math.min(1, (rpm - idleRpm) / (redline - idleRpm)));
  const boostPsi =
    throttle > 0.1 ? Math.max(0, Math.pow(ratio, 0.9) * throttle * maxBoostPsi) : 0;
  const decibels = Math.round(74 + ratio * (track.peakDb - 74) * (0.45 + 0.55 * throttle));

  return {
    rpm: Math.round(rpm),
    throttle,
    boostPsi,
    gear,
    decibels,
    phaseLabel,
  };
}

function makeDistortionCurve(amount: number): Float32Array<ArrayBuffer> {
  const samples = 256;
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  const deg = Math.PI / 180;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / samples - 1;
    curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

class DodgeEngineAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscCylinder: OscillatorNode | null = null;
  private oscExhaust: OscillatorNode | null = null;
  private lfoCam: OscillatorNode | null = null;
  private lfoGain: GainNode | null = null;
  private exhaustFilter: BiquadFilterNode | null = null;
  private subFilter: BiquadFilterNode | null = null;
  private shaper: WaveShaperNode | null = null;

  private whineOscA: OscillatorNode | null = null;
  private whineOscB: OscillatorNode | null = null;
  private whineFilter: BiquadFilterNode | null = null;
  private whineGain: GainNode | null = null;

  private noiseSource: AudioBufferSourceNode | null = null;
  private noiseFilter: BiquadFilterNode | null = null;
  private noiseGain: GainNode | null = null;

  private running = false;
  private profile: EngineProfileId = 'hellcat_whine';
  private volume = 0.72;
  private muted = false;
  private lastBurstTime = 0;

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.06 * white) / 1.06;
      lastOut = data[i];
    }
    return buffer;
  }

  start(profile: EngineProfileId) {
    this.profile = profile;
    if (this.running) {
      if (this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.applyMasterVolume();
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    // Warm saturation to replicate V8 header bark
    const shaper = ctx.createWaveShaper();
    shaper.curve = makeDistortionCurve(profile === 'demon_roar' ? 28 : 16);
    shaper.oversample = '2x';

    const exhaustFilter = ctx.createBiquadFilter();
    exhaustFilter.type = 'lowpass';
    exhaustFilter.frequency.value = 320;
    exhaustFilter.Q.value = 2.4;

    const subFilter = ctx.createBiquadFilter();
    subFilter.type = 'lowpass';
    subFilter.frequency.value = 140;

    // Primary cross-plane V8 bank oscillators
    const oscPrimary = ctx.createOscillator();
    oscPrimary.type = 'sawtooth';
    oscPrimary.frequency.value = 46;

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.value = 23;

    const oscCylinder = ctx.createOscillator();
    oscCylinder.type = 'sawtooth';
    oscCylinder.frequency.value = 92;

    const oscExhaust = ctx.createOscillator();
    oscExhaust.type = 'square';
    oscExhaust.frequency.value = 69;

    // Cam lope LFO modulates exhaust filter cutoff and amplitude subtly
    const lfoCam = ctx.createOscillator();
    lfoCam.type = 'sine';
    lfoCam.frequency.value = 6.2;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 85;
    lfoCam.connect(lfoGain);
    lfoGain.connect(exhaustFilter.frequency);

    const gPrimary = ctx.createGain();
    gPrimary.gain.value = 0.36;
    const gSub = ctx.createGain();
    gSub.gain.value = 0.56;
    const gCyl = ctx.createGain();
    gCyl.gain.value = 0.16;
    const gExh = ctx.createGain();
    gExh.gain.value = 0.09;

    oscPrimary.connect(gPrimary);
    oscCylinder.connect(gCyl);
    oscExhaust.connect(gExh);
    gPrimary.connect(shaper);
    gCyl.connect(shaper);
    gExh.connect(shaper);
    shaper.connect(exhaustFilter);
    exhaustFilter.connect(masterGain);

    oscSub.connect(gSub);
    gSub.connect(subFilter);
    subFilter.connect(masterGain);

    // Supercharger dual-oscillator gear whine (slightly detuned for realistic twin-screw edge)
    const whineOscA = ctx.createOscillator();
    whineOscA.type = 'sawtooth';
    whineOscA.frequency.value = 520;

    const whineOscB = ctx.createOscillator();
    whineOscB.type = 'sine';
    whineOscB.frequency.value = 1045;

    const whineFilter = ctx.createBiquadFilter();
    whineFilter.type = 'bandpass';
    whineFilter.frequency.value = 1100;
    whineFilter.Q.value = 5.5;

    const whineGain = ctx.createGain();
    whineGain.gain.value = 0.0001;

    whineOscA.connect(whineFilter);
    whineOscB.connect(whineFilter);
    whineFilter.connect(whineGain);
    whineGain.connect(masterGain);

    // Air intake rush + exhaust rasp noise loop
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = this.createNoiseBuffer(ctx);
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 780;
    noiseFilter.Q.value = 1.1;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.02;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    oscPrimary.start();
    oscSub.start();
    oscCylinder.start();
    oscExhaust.start();
    lfoCam.start();
    whineOscA.start();
    whineOscB.start();
    noiseSource.start();

    this.ctx = ctx;
    this.masterGain = masterGain;
    this.analyser = analyser;
    this.oscPrimary = oscPrimary;
    this.oscSub = oscSub;
    this.oscCylinder = oscCylinder;
    this.oscExhaust = oscExhaust;
    this.lfoCam = lfoCam;
    this.lfoGain = lfoGain;
    this.exhaustFilter = exhaustFilter;
    this.subFilter = subFilter;
    this.shaper = shaper;
    this.whineOscA = whineOscA;
    this.whineOscB = whineOscB;
    this.whineFilter = whineFilter;
    this.whineGain = whineGain;
    this.noiseSource = noiseSource;
    this.noiseFilter = noiseFilter;
    this.noiseGain = noiseGain;
    this.running = true;

    this.applyMasterVolume();
  }

  private applyMasterVolume() {
    if (!this.ctx || !this.masterGain) return;
    const target = this.muted ? 0.0001 : Math.max(0.0001, this.volume * 0.34);
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    this.applyMasterVolume();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    this.applyMasterVolume();
  }

  setProfile(profile: EngineProfileId) {
    this.profile = profile;
    if (this.shaper) {
      this.shaper.curve = makeDistortionCurve(
        profile === 'demon_roar' ? 32 : profile === 'hellcat_whine' ? 20 : 14
      );
    }
  }

  triggerExhaustCrack() {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    if (now - this.lastBurstTime < 0.25) return;
    this.lastBurstTime = now;

    // Short percussive filtered combustion pop (upshift / launch bark)
    const popOsc = this.ctx.createOscillator();
    popOsc.type = 'sawtooth';
    popOsc.frequency.setValueAtTime(160, now);
    popOsc.frequency.exponentialRampToValueAtTime(38, now + 0.14);

    const popGain = this.ctx.createGain();
    popGain.gain.setValueAtTime(this.muted ? 0.0001 : 0.48 * this.volume, now);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    const popFilter = this.ctx.createBiquadFilter();
    popFilter.type = 'lowpass';
    popFilter.frequency.setValueAtTime(950, now);
    popFilter.frequency.exponentialRampToValueAtTime(140, now + 0.16);

    popOsc.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(this.masterGain);
    popOsc.start(now);
    popOsc.stop(now + 0.2);
  }

  update(rpm: number, throttle = 0.5) {
    if (
      !this.running ||
      !this.ctx ||
      !this.oscPrimary ||
      !this.oscSub ||
      !this.oscCylinder ||
      !this.oscExhaust ||
      !this.lfoCam ||
      !this.lfoGain ||
      !this.exhaustFilter ||
      !this.subFilter ||
      !this.whineOscA ||
      !this.whineOscB ||
      !this.whineFilter ||
      !this.whineGain ||
      !this.noiseFilter ||
      !this.noiseGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    const ratio = Math.max(0, Math.min(1, (rpm - 750) / 5750));
    const thr = Math.max(0, Math.min(1, throttle));

    const baseFreq =
      this.profile === 'demon_roar' ? 40 : this.profile === 'supercharged_v8' ? 44 : 47;
    const topFreq =
      this.profile === 'demon_roar' ? 196 : this.profile === 'supercharged_v8' ? 205 : 220;
    const f = baseFreq + ratio * (topFreq - baseFreq);

    this.oscPrimary.frequency.setTargetAtTime(f, now, 0.04);
    this.oscSub.frequency.setTargetAtTime(f * 0.5, now, 0.04);
    // Cross-plane uneven offset adds genuine V8 rumble
    this.oscCylinder.frequency.setTargetAtTime(f * 1.98, now, 0.04);
    this.oscExhaust.frequency.setTargetAtTime(
      f * (this.profile === 'demon_roar' ? 1.5 : 1.49),
      now,
      0.04
    );

    // Stronger cam chop at idle, smooths out as RPM climbs
    this.lfoCam.frequency.setTargetAtTime(5.4 + ratio * 18, now, 0.06);
    this.lfoGain.gain.setTargetAtTime((1 - ratio * 0.72) * 110 + 18, now, 0.06);

    const cutoffBase = this.profile === 'demon_roar' ? 280 : 240;
    const cutoffSpan = this.profile === 'demon_roar' ? 1650 : 1280;
    this.exhaustFilter.frequency.setTargetAtTime(
      cutoffBase + ratio * cutoffSpan * (0.45 + thr * 0.6),
      now,
      0.05
    );
    this.subFilter.frequency.setTargetAtTime(115 + ratio * 165, now, 0.05);

    // Supercharger whine tuning per engine profile
    const whineMult =
      this.profile === 'hellcat_whine' ? 1.0 : this.profile === 'demon_roar' ? 0.85 : 0.42;
    const whineFreqBase = this.profile === 'hellcat_whine' ? 680 : 520;
    const whineFreqTop = this.profile === 'hellcat_whine' ? 3150 : 2650;
    const wFreq = whineFreqBase + ratio * (whineFreqTop - whineFreqBase);
    this.whineOscA.frequency.setTargetAtTime(wFreq, now, 0.045);
    this.whineOscB.frequency.setTargetAtTime(wFreq * 2.008, now, 0.045);
    this.whineFilter.frequency.setTargetAtTime(wFreq * 1.15, now, 0.05);

    const whineAmp =
      ratio > 0.08
        ? Math.pow(ratio, 1.12) * (0.25 + thr * 0.85) * 0.14 * whineMult
        : 0.0001;
    this.whineGain.gain.setTargetAtTime(Math.max(0.0001, whineAmp), now, 0.05);

    // Air intake & exhaust turbulence
    const noiseFreq = 450 + ratio * 2200;
    const noiseVol = 0.015 + Math.pow(ratio, 1.2) * (0.04 + thr * 0.12);
    this.noiseFilter.frequency.setTargetAtTime(noiseFreq, now, 0.05);
    this.noiseGain.gain.setTargetAtTime(noiseVol, now, 0.05);
  }

  getFrequencyData(target: Uint8Array<ArrayBuffer>): boolean {
    if (!this.running || !this.analyser) return false;
    this.analyser.getByteFrequencyData(target);
    return true;
  }

  stop() {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const refs = {
      oscPrimary: this.oscPrimary,
      oscSub: this.oscSub,
      oscCylinder: this.oscCylinder,
      oscExhaust: this.oscExhaust,
      lfoCam: this.lfoCam,
      whineOscA: this.whineOscA,
      whineOscB: this.whineOscB,
      noiseSource: this.noiseSource,
    };

    try {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.06);
      setTimeout(() => {
        try {
          refs.oscPrimary?.stop();
          refs.oscSub?.stop();
          refs.oscCylinder?.stop();
          refs.oscExhaust?.stop();
          refs.lfoCam?.stop();
          refs.whineOscA?.stop();
          refs.whineOscB?.stop();
          refs.noiseSource?.stop();
          ctx.close();
        } catch {
          // ignore close errors
        }
      }, 220);
    } catch {
      // ignore stop errors
    }

    this.running = false;
    this.ctx = null;
    this.masterGain = null;
    this.analyser = null;
    this.oscPrimary = null;
    this.oscSub = null;
    this.oscCylinder = null;
    this.oscExhaust = null;
    this.lfoCam = null;
    this.lfoGain = null;
    this.exhaustFilter = null;
    this.subFilter = null;
    this.shaper = null;
    this.whineOscA = null;
    this.whineOscB = null;
    this.whineFilter = null;
    this.whineGain = null;
    this.noiseSource = null;
    this.noiseFilter = null;
    this.noiseGain = null;
  }
}

export const engineAudio = new DodgeEngineAudioEngine();
