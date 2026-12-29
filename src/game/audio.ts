// Synthesized Escape Room Sound & Ambient Engine (Web Audio API - zero external files)

export type AmbientTheme = 'sektor07' | 'chronos' | 'lab13' | 'nocturne' | 'abyss' | 'express' | 'sternwarte' | 'orbital';

class BunkerAudio {
  private ctx: AudioContext | null = null;
  public muted = false;
  public ambientEnabled = false;
  private ambientCleanup: (() => void) | null = null;
  private currentAmbientTheme: AmbientTheme | null = null;

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (!this.ctx) return null;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
      return null;
    }
    return this.ctx;
  }

  public setMuted(mute: boolean) {
    this.muted = mute;
    if (mute) {
      this.stopAmbientNodes();
    } else if (this.ambientEnabled && this.currentAmbientTheme) {
      this.startAmbient(this.currentAmbientTheme);
    }
  }

  public setAmbient(enabled: boolean, theme: AmbientTheme) {
    this.ambientEnabled = enabled;
    this.currentAmbientTheme = theme;
    if (enabled && !this.muted) {
      this.startAmbient(theme);
    } else {
      this.stopAmbientNodes();
    }
  }

  private stopAmbientNodes() {
    if (this.ambientCleanup) {
      this.ambientCleanup();
      this.ambientCleanup = null;
    }
  }

  public stopAmbient() {
    this.ambientEnabled = false;
    this.stopAmbientNodes();
  }

  private startAmbient(theme: AmbientTheme) {
    this.stopAmbient();
    const ctx = this.getContext();
    if (!ctx) return;

    if (theme === 'chronos') {
      // Soft rhythmic mechanical clock pendulum tick-tock every 1000ms
      let toggle = false;
      const tick = () => {
        if (this.muted || !this.ambientEnabled) return;
        const c = this.getContext();
        if (!c) return;
        const now = c.currentTime;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(toggle ? 980 : 760, now);
        osc.frequency.exponentialRampToValueAtTime(180, now + 0.02);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.025);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(now);
        osc.stop(now + 0.03);
        toggle = !toggle;
      };
      const id = window.setInterval(tick, 1000);
      this.ambientCleanup = () => window.clearInterval(id);
      return;
    }

    // Continuous subtle low hum / sterile ventilation / ambience per scenario
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type =
      theme === 'sektor07' || theme === 'express'
        ? 'sawtooth'
        : theme === 'nocturne' || theme === 'sternwarte'
          ? 'triangle'
          : 'sine';
    const freqMap: Record<Exclude<AmbientTheme, 'chronos'>, number> = {
      sektor07: 54,
      lab13: 112,
      nocturne: 68,
      abyss: 48,
      express: 62,
      sternwarte: 74,
      orbital: 96,
    };
    osc.frequency.setValueAtTime(freqMap[theme], ctx.currentTime);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(
      theme === 'sektor07' || theme === 'abyss' || theme === 'express' ? 140 : theme === 'nocturne' || theme === 'sternwarte' ? 165 : 240,
      ctx.currentTime
    );
    gain.gain.setValueAtTime(theme === 'sektor07' || theme === 'express' ? 0.025 : 0.02, ctx.currentTime);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    this.ambientCleanup = () => {
      try {
        osc.stop();
        osc.disconnect();
        filter.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };
  }

  // Heavy metallic toggle switch clack
  playSwitch(on: boolean) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(on ? 520 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 140 : 90, now + 0.045);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  // Subtle tick when turning radio dial / wheels / clock
  playDialTick() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.015);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  // Power restored / unlock startup
  playPowerUp() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(55, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.55);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(480, now);

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.68);
  }

  // Confirmation chime
  playChannelLock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.14, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.22);
    });
  }

  // Patch cable plug-in thud
  playCablePlug() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.07);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  // Mechanical typewriter / keypad clack
  playTypewriterKey() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.035);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  // Error buzz
  playError() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.22);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  // Heavy vault / blast door unlock
  playHeavyUnlock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [110, 146.83, 220, 329.63].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.18, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.48);
    });
  }

  // Paper / card rustle or flip
  playPaper() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.06;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2600, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  // Partner knock signal (3 crisp knocks on glass/metal)
  playKnock() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.16, 0.34].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(260, now + offset);
      osc.frequency.exponentialRampToValueAtTime(85, now + offset + 0.06);
      gain.gain.setValueAtTime(0.28, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    });
  }

  // Pneumatic airlock transfer hiss + clunk
  playAirlockTransfer() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.35);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.sin((i / bufferSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + 0.35);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    // Final metallic lock thud
    const thud = ctx.createOscillator();
    const tGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(160, now + 0.3);
    thud.frequency.exponentialRampToValueAtTime(50, now + 0.42);
    tGain.gain.setValueAtTime(0.22, now + 0.3);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    thud.connect(tGain);
    tGain.connect(ctx.destination);
    thud.start(now + 0.3);
    thud.stop(now + 0.45);
  }

  // UV Lamp click + faint high-voltage buzz
  playUvToggle(on: boolean) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(on ? 440 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(on ? 1120 : 280, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }
  // Hydrophone Morse Beep (dot = 110ms, dash = 320ms)
  playMorseTone(durationSec: number) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
    gain.gain.setValueAtTime(0.16, now + Math.max(0.02, durationSec - 0.02));
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  }
}

export const bunkerAudio = new BunkerAudio();
