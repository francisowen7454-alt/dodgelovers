// Synthesizes responsive Dodge V8 / Supercharged / V10 engine acoustics using Web Audio API.
export type EngineProfileId = 'hellcat' | 'demon170' | 'viper';

class DodgeEngineAudio {
  private ctx: AudioContext | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private whineOsc: OscillatorNode | null = null;
  private whineGain: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private running = false;
  private profile: EngineProfileId = 'demon170';

  start(profile: EngineProfileId) {
    this.profile = profile;
    if (this.running) {
      this.update(1000);
      return;
    }

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 280;
    filter.Q.value = 2.6;

    const oscPrimary = ctx.createOscillator();
    oscPrimary.type = 'sawtooth';
    oscPrimary.frequency.value = 52;

    const oscSub = ctx.createOscillator();
    oscSub.type = 'triangle';
    oscSub.frequency.value = 26;

    const oscHarmonic = ctx.createOscillator();
    oscHarmonic.type = 'square';
    oscHarmonic.frequency.value = 104;

    const primaryGain = ctx.createGain();
    primaryGain.gain.value = 0.34;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.45;
    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.09;

    // Supercharger whine (Demon 170 & Hellcat only)
    const whineOsc = ctx.createOscillator();
    whineOsc.type = 'sine';
    whineOsc.frequency.value = 420;
    const whineGain = ctx.createGain();
    whineGain.gain.value = 0.0001;

    oscPrimary.connect(primaryGain);
    oscSub.connect(subGain);
    oscHarmonic.connect(harmonicGain);

    primaryGain.connect(filter);
    subGain.connect(filter);
    harmonicGain.connect(filter);
    filter.connect(master);

    whineOsc.connect(whineGain);
    whineGain.connect(master);

    master.connect(ctx.destination);

    oscPrimary.start();
    oscSub.start();
    oscHarmonic.start();
    whineOsc.start();

    master.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.35);

    this.ctx = ctx;
    this.oscPrimary = oscPrimary;
    this.oscSub = oscSub;
    this.oscHarmonic = oscHarmonic;
    this.whineOsc = whineOsc;
    this.whineGain = whineGain;
    this.masterGain = master;
    this.filter = filter;
    this.running = true;
  }

  setProfile(profile: EngineProfileId) {
    this.profile = profile;
  }

  update(rpm: number) {
    if (!this.running || !this.ctx || !this.oscPrimary || !this.oscSub || !this.oscHarmonic || !this.filter || !this.whineOsc || !this.whineGain) {
      return;
    }

    const now = this.ctx.currentTime;
    const ratio = Math.max(0, Math.min(1, (rpm - 750) / 5750));

    // Firing-order fundamental frequency scaling
    const baseIdle = this.profile === 'viper' ? 56 : this.profile === 'demon170' ? 42 : 46;
    const maxFreq = this.profile === 'viper' ? 245 : this.profile === 'demon170' ? 195 : 210;
    const fundamental = baseIdle + ratio * (maxFreq - baseIdle);

    this.oscPrimary.frequency.setTargetAtTime(fundamental, now, 0.05);
    this.oscSub.frequency.setTargetAtTime(fundamental * 0.5, now, 0.05);
    this.oscHarmonic.frequency.setTargetAtTime(
      fundamental * (this.profile === 'viper' ? 2.5 : 2.0),
      now,
      0.05
    );

    const cutoff = this.profile === 'viper' ? 360 + ratio * 1550 : 250 + ratio * 1150;
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.05);

    // Supercharger whine active on Hellcat & Demon 170
    if (this.profile === 'viper') {
      this.whineGain.gain.setTargetAtTime(0.0001, now, 0.08);
    } else {
      const whineFreq = 460 + ratio * (this.profile === 'demon170' ? 2650 : 2150);
      const whineVol = ratio > 0.12 ? Math.pow(ratio, 1.3) * (this.profile === 'demon170' ? 0.095 : 0.065) : 0.0001;
      this.whineOsc.frequency.setTargetAtTime(whineFreq, now, 0.06);
      this.whineGain.gain.setTargetAtTime(Math.max(0.0001, whineVol), now, 0.06);
    }
  }

  stop() {
    if (!this.running || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    try {
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
      setTimeout(() => {
        try {
          this.oscPrimary?.stop();
          this.oscSub?.stop();
          this.oscHarmonic?.stop();
          this.whineOsc?.stop();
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
    this.oscPrimary = null;
    this.oscSub = null;
    this.oscHarmonic = null;
    this.whineOsc = null;
    this.whineGain = null;
    this.masterGain = null;
    this.filter = null;
  }
}

export const engineAudio = new DodgeEngineAudio();
