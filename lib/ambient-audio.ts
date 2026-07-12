/**
 * Synthesized ambient bed, zero audio files: engine hum for the desert,
 * a warm bar murmur for the lounge, crossfaded by scroll progress.
 * Off by default; starts only from a user gesture (the sound toggle).
 */
class AmbientAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private engine: GainNode | null = null;
  private lounge: GainNode | null = null;
  private playing = false;
  private mix = 0;

  private makeNoise(ctx: AudioContext, brown: boolean) {
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white * 0.5;
      }
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    return src;
  }

  private start() {
    const ctx = new AudioContext();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // engine: brown noise through a low rumble + sub sine, slow surge LFO
    this.engine = ctx.createGain();
    this.engine.connect(this.master);
    const eNoise = this.makeNoise(ctx, true);
    const eLP = ctx.createBiquadFilter();
    eLP.type = "lowpass";
    eLP.frequency.value = 120;
    const eGain = ctx.createGain();
    eGain.gain.value = 0.5;
    eNoise.connect(eLP).connect(eGain).connect(this.engine);
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.value = 52;
    const subGain = ctx.createGain();
    subGain.gain.value = 0.05;
    sub.connect(subGain).connect(this.engine);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain).connect(eGain.gain);
    eNoise.start();
    sub.start();
    lfo.start();

    // lounge: softer band of noise + a faint warm dyad, like a room talking
    this.lounge = ctx.createGain();
    this.lounge.connect(this.master);
    const lNoise = this.makeNoise(ctx, true);
    const lBP = ctx.createBiquadFilter();
    lBP.type = "bandpass";
    lBP.frequency.value = 520;
    lBP.Q.value = 0.6;
    const lGain = ctx.createGain();
    lGain.gain.value = 0.35;
    lNoise.connect(lBP).connect(lGain).connect(this.lounge);
    const lLfo = ctx.createOscillator();
    lLfo.frequency.value = 0.07;
    const lLfoGain = ctx.createGain();
    lLfoGain.gain.value = 0.1;
    lLfo.connect(lLfoGain).connect(lGain.gain);
    [174.6, 261.6].forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.012;
      osc.connect(g).connect(this.lounge!);
      osc.start();
    });
    lNoise.start();
    lLfo.start();

    this.applyMix();
  }

  /** p = world progress 0..1; engine fades to lounge across the warp */
  setMix(p: number) {
    this.mix = Math.min(1, Math.max(0, (p - 0.55) / 0.18));
    this.applyMix();
  }

  private applyMix() {
    if (!this.ctx || !this.engine || !this.lounge) return;
    const t = this.ctx.currentTime;
    this.engine.gain.setTargetAtTime(1 - this.mix, t, 0.4);
    this.lounge.gain.setTargetAtTime(this.mix, t, 0.4);
  }

  async toggle(): Promise<boolean> {
    if (!this.ctx) this.start();
    const ctx = this.ctx!;
    if (ctx.state === "suspended") await ctx.resume();
    this.playing = !this.playing;
    this.master!.gain.setTargetAtTime(this.playing ? 0.14 : 0, ctx.currentTime, 0.5);
    return this.playing;
  }
}

export const ambient = new AmbientAudio();
