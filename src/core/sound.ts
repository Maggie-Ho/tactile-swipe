import type { SoundPreset } from './types';

/**
 * Zero-dependency Web Audio procedural foley synthesizer.
 * Generates tactile micro-sounds synced to physical swipe distance & velocity
 * across all 18 original tactile swipe skins.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private accumDist = 0;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.6);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public onDrag(preset: SoundPreset, progress: number, delta: number, velocity: number): void {
    if (!this.enabled || preset === 'none') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const absDelta = Math.abs(delta);
    this.accumDist += absDelta;
    const speed = Math.min(4.5, Math.abs(velocity));
    const now = ctx.currentTime;

    switch (preset) {
      case 'tear': {
        if (this.accumDist >= 0.026) {
          this.accumDist %= 0.026;
          this.playNoiseBurst(ctx, now, 1650 + progress * 750 + (Math.random() - 0.5) * 480, 2.8, 0.032, Math.min(0.13, 0.045 + speed * 0.025));
        }
        break;
      }
      case 'match': {
        if (this.accumDist >= 0.028) {
          this.accumDist %= 0.028;
          const g = Math.min(0.12, 0.035 + speed * 0.025);
          this.playNoiseBurst(ctx, now, 2200 + speed * 380 + (Math.random() - 0.5) * 600, 1.8, 0.042, g);
          if (Math.random() < 0.35) {
            this.playTone(ctx, now, 3600 + Math.random() * 1400, 1400, 0.015, g * 0.45, 'triangle');
          }
        }
        break;
      }
      case 'bolt': {
        if (this.accumDist >= 0.095) {
          this.accumDist %= 0.095;
          this.playTone(ctx, now, 540 + progress * 140, 260, 0.022, 0.08, 'triangle');
          this.playNoiseBurst(ctx, now, 1100, 3.8, 0.024, 0.045);
        }
        break;
      }
      case 'scratch': {
        if (this.accumDist >= 0.024) {
          this.accumDist %= 0.024;
          this.playNoiseBurst(ctx, now, 3100 + progress * 600 + (Math.random() - 0.5) * 700, 4.2, 0.028, Math.min(0.1, 0.032 + speed * 0.02));
        }
        break;
      }
      case 'shutter': {
        if (this.accumDist >= 0.055) {
          this.accumDist %= 0.055;
          const f = 2200 + progress * 400 + (Math.random() - 0.5) * 200;
          this.playTone(ctx, now, f, f * 0.45, 0.014, 0.085, 'square');
          this.playNoiseBurst(ctx, now, 3400, 5.0, 0.012, 0.045);
        }
        break;
      }
      case 'peel': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 1450 + progress * 900 + speed * 260, 1.4, 0.055, Math.min(0.08, 0.024 + speed * 0.018));
        }
        break;
      }
      case 'breaker': {
        if (this.accumDist >= 0.08) {
          this.accumDist %= 0.08;
          this.playTone(ctx, now, 320 + progress * 220, 180, 0.028, 0.09, 'sawtooth');
          if (progress > 0.55) {
            this.playNoiseBurst(ctx, now, 4200, 3.0, 0.018, 0.06);
          }
        }
        break;
      }
      case 'fader': {
        if (this.accumDist >= 0.045) {
          this.accumDist %= 0.045;
          // Silky studio linear glide + subtle rising musical harmonic
          const note = 220 * Math.pow(2, progress * 1.0);
          this.playTone(ctx, now, note, note * 1.01, 0.045, 0.028, 'sine');
          this.playNoiseBurst(ctx, now, 900, 1.5, 0.03, 0.02);
        }
        break;
      }
      case 'highlighter': {
        if (this.accumDist >= 0.03) {
          this.accumDist %= 0.03;
          // Felt-tip marker glide + faint squeak overtone
          this.playNoiseBurst(ctx, now, 1800 + speed * 320, 3.2, 0.045, Math.min(0.075, 0.022 + speed * 0.018));
          this.playTone(ctx, now, 2600 + progress * 300, 2500 + progress * 300, 0.03, 0.012, 'sine');
        }
        break;
      }
      case 'wax': {
        if (this.accumDist >= 0.04) {
          this.accumDist %= 0.04;
          // Warm viscous damped glide
          this.playNoiseBurst(ctx, now, 520 + speed * 140, 1.8, 0.055, 0.055);
        }
        break;
      }
      case 'tape': {
        if (this.accumDist >= 0.048) {
          this.accumDist %= 0.048;
          // Retro plastic cassette reel gear ticks
          this.playTone(ctx, now, 1280 + progress * 240, 740, 0.014, 0.06, 'triangle');
          this.playNoiseBurst(ctx, now, 1800, 4.0, 0.016, 0.03);
        }
        break;
      }
      case 'velcro': {
        if (this.accumDist >= 0.018) {
          this.accumDist %= 0.018;
          // Gritty high-density hook-and-loop rip bursts!
          const f = 1350 + (Math.random() - 0.5) * 900 + progress * 500;
          this.playNoiseBurst(ctx, now, f, 3.6, 0.024, Math.min(0.14, 0.055 + speed * 0.025));
        }
        break;
      }
      case 'curtain': {
        if (this.accumDist >= 0.05) {
          this.accumDist %= 0.05;
          // Brass curtain rings softly sliding on rod
          this.playNoiseBurst(ctx, now, 1200 + speed * 200, 1.6, 0.05, 0.04);
          this.playTone(ctx, now, 2800 + Math.random() * 400, 2650, 0.025, 0.022, 'sine');
        }
        break;
      }
      case 'wiper': {
        if (this.accumDist >= 0.034) {
          this.accumDist %= 0.034;
          // Wet rubber-on-glass sweep
          this.playSweptNoise(ctx, now, 950 + progress * 400, 620 + progress * 300, 2.6, 0.06, 0.065);
        }
        break;
      }
      case 'pulltab': {
        if (this.accumDist >= 0.055) {
          this.accumDist %= 0.055;
          // Strained scored aluminum creak + tiny early hiss
          this.playTone(ctx, now, 1950 + progress * 850, 1500, 0.022, 0.055, 'triangle');
          if (progress > 0.45) {
            this.playNoiseBurst(ctx, now, 4800, 1.4, 0.04, 0.045);
          }
        }
        break;
      }
      case 'zippo': {
        if (this.accumDist >= 0.036) {
          this.accumDist %= 0.036;
          // Raspy knurled steel flint wheel spin!
          this.playNoiseBurst(ctx, now, 3800 + (Math.random() - 0.5) * 800, 3.0, 0.022, 0.11);
          this.playTone(ctx, now, 2400 + progress * 900, 1100, 0.016, 0.065, 'sawtooth');
        }
        break;
      }
      case 'stamp': {
        if (this.accumDist >= 0.12) {
          this.accumDist %= 0.12;
          // Crisp metal conductor hole-punch!
          this.playNoiseBurst(ctx, now, 2900, 2.4, 0.022, 0.12);
          this.playTone(ctx, now, 920, 310, 0.025, 0.09, 'triangle');
        }
        break;
      }
      case 'magnet': {
        if (this.accumDist >= 0.042) {
          this.accumDist %= 0.042;
          const f = 140 + progress * progress * 340;
          this.playTone(ctx, now, f, f * 1.06, 0.05, 0.028 + progress * 0.035, 'sine');
        }
        break;
      }
      case 'butter': {
        if (this.accumDist >= 0.035) {
          this.accumDist %= 0.035;
          this.playNoiseBurst(ctx, now, 1150 + speed * 220, 1.5, 0.05, 0.055);
        }
        break;
      }
      case 'frost': {
        if (this.accumDist >= 0.022) {
          this.accumDist %= 0.022;
          this.playNoiseBurst(ctx, now, 3400 + (Math.random() - 0.5) * 1200, 3.2, 0.03, Math.min(0.12, 0.045 + speed * 0.022));
        }
        break;
      }
      case 'ribbon': {
        if (this.accumDist >= 0.038) {
          this.accumDist %= 0.038;
          this.playNoiseBurst(ctx, now, 2100 + progress * 600, 1.3, 0.055, 0.045);
        }
        break;
      }
      case 'comb': {
        // Real ascending C-major pentatonic music-box metal tine plucks!
        if (this.accumDist >= 0.068) {
          this.accumDist %= 0.068;
          const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
          const idx = Math.min(scale.length - 1, Math.floor(progress * scale.length));
          const f = scale[idx];
          this.playTone(ctx, now, f, f * 0.998, 0.34, 0.075, 'sine');
          this.playTone(ctx, now, f * 2.0, f * 1.995, 0.14, 0.025, 'triangle');
        }
        break;
      }
      case 'saw': {
        if (this.accumDist >= 0.026) {
          this.accumDist %= 0.026;
          this.playNoiseBurst(ctx, now, 1350 + speed * 280 + (Math.random() - 0.5) * 350, 2.2, 0.045, Math.min(0.13, 0.05 + speed * 0.025));
          this.playTone(ctx, now, 220 + speed * 45, 170, 0.035, 0.045, 'sawtooth');
        }
        break;
      }
      case 'roller': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 680 + speed * 160, 1.4, 0.055, 0.06);
        }
        break;
      }
      case 'measure': {
        if (this.accumDist >= 0.024) {
          this.accumDist %= 0.024;
          this.playNoiseBurst(ctx, now, 3200 + progress * 900, 4.5, 0.022, 0.075);
          this.playTone(ctx, now, 1800 + progress * 400, 1500, 0.014, 0.03, 'triangle');
        }
        break;
      }
      case 'chalk': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 950 + speed * 250, 1.2, 0.06, 0.065);
        }
        break;
      }
      case 'tuner': {
        // Analog FM radio static bursts sweeping between stations
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 1900 + Math.sin(progress * 24.0) * 900, 1.6, 0.045, 0.065);
          const carrier = 620 + Math.sin(progress * 18.0) * 240;
          this.playTone(ctx, now, carrier, carrier * 1.04, 0.035, 0.022, 'sine');
        }
        break;
      }
      case 'floppy': {
        if (this.accumDist >= 0.055) {
          this.accumDist %= 0.055;
          this.playNoiseBurst(ctx, now, 2600 + progress * 400, 3.5, 0.022, 0.07);
          this.playTone(ctx, now, 1100 + progress * 200, 820, 0.018, 0.045, 'triangle');
        }
        break;
      }
      case 'typewriter': {
        if (this.accumDist >= 0.045) {
          this.accumDist %= 0.045;
          this.playTone(ctx, now, 1650 + (Math.random() - 0.5) * 180, 680, 0.014, 0.085, 'square');
          this.playNoiseBurst(ctx, now, 3000, 4.5, 0.015, 0.055);
        }
        break;
      }
      case 'abacus': {
        // Crisp resonant hardwood bead clicks
        if (this.accumDist >= 0.14) {
          this.accumDist %= 0.14;
          const f = 880 + progress * 340 + (Math.random() - 0.5) * 90;
          this.playTone(ctx, now, f, f * 0.52, 0.028, 0.12, 'triangle');
          this.playNoiseBurst(ctx, now, 1800, 4.0, 0.016, 0.05);
        }
        break;
      }
      case 'blinds': {
        if (this.accumDist >= 0.05) {
          this.accumDist %= 0.05;
          this.playTone(ctx, now, 1300 + progress * 500, 920, 0.02, 0.05, 'triangle');
          this.playNoiseBurst(ctx, now, 2200, 3.0, 0.025, 0.04);
        }
        break;
      }
      case 'eclipse': {
        if (this.accumDist >= 0.05) {
          this.accumDist %= 0.05;
          const f = 110 + progress * 90;
          this.playTone(ctx, now, f, f * 0.96, 0.09, 0.04, 'sine');
        }
        break;
      }
      case 'zip_tie': {
        // Tight high-frequency plastic nylon ratchet teeth!
        if (this.accumDist >= 0.02) {
          this.accumDist %= 0.02;
          const f = 2900 + progress * 750;
          this.playTone(ctx, now, f, f * 0.42, 0.011, 0.09, 'square');
        }
        break;
      }
      case 'syringe': {
        if (this.accumDist >= 0.036) {
          this.accumDist %= 0.036;
          this.playNoiseBurst(ctx, now, 780 + progress * 480, 2.4, 0.048, 0.05);
        }
        break;
      }
      case 'telegraph': {
        if (this.accumDist >= 0.16) {
          this.accumDist %= 0.16;
          this.playTone(ctx, now, 760 + progress * 180, 360, 0.035, 0.10, 'triangle');
        }
        break;
      }
      case 'domino': {
        if (this.accumDist >= 0.095) {
          this.accumDist %= 0.095;
          const f = 1480 + progress * 420 + (Math.random() - 0.5) * 140;
          this.playTone(ctx, now, f, f * 0.48, 0.022, 0.11, 'triangle');
          this.playNoiseBurst(ctx, now, 2900, 3.8, 0.016, 0.06);
        }
        break;
      }
      case 'espresso': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 2400 + progress * 1200, 1.4, 0.055, 0.065);
          this.playTone(ctx, now, 130 + progress * 40, 125, 0.05, 0.035, 'sawtooth');
        }
        break;
      }
      case 'champagne': {
        if (this.accumDist >= 0.048) {
          this.accumDist %= 0.048;
          // Tight strained cork squeak rising in pitch
          const f = 540 + progress * 620;
          this.playTone(ctx, now, f, f * 1.12, 0.036, 0.065, 'sine');
          this.playNoiseBurst(ctx, now, 1400, 3.5, 0.028, 0.04);
        }
        break;
      }
      case 'tea': {
        if (this.accumDist >= 0.034) {
          this.accumDist %= 0.034;
          this.playNoiseBurst(ctx, now, 1500 + speed * 260, 1.6, 0.05, 0.055);
        }
        break;
      }
      case 'chocolate': {
        if (this.accumDist >= 0.024) {
          this.accumDist %= 0.024;
          // Crinkly metallic aluminum foil rustle
          this.playNoiseBurst(ctx, now, 4200 + (Math.random() - 0.5) * 1400, 2.6, 0.026, 0.095);
        }
        break;
      }
      case 'chronograph': {
        // Ultra-crisp Swiss 60-click dive bezel detents!
        if (this.accumDist >= 0.025) {
          this.accumDist %= 0.025;
          const f = 3100 + (Math.random() - 0.5) * 180;
          this.playTone(ctx, now, f, f * 0.52, 0.011, 0.085, 'triangle');
          this.playNoiseBurst(ctx, now, 4600, 6.0, 0.01, 0.04);
        }
        break;
      }
      case 'microscope': {
        if (this.accumDist >= 0.042) {
          this.accumDist %= 0.042;
          this.playNoiseBurst(ctx, now, 1100 + progress * 400, 3.0, 0.035, 0.035);
          this.playTone(ctx, now, 420 + progress * 240, 400 + progress * 240, 0.03, 0.02, 'sine');
        }
        break;
      }
      case 'compass': {
        if (this.accumDist >= 0.045) {
          this.accumDist %= 0.045;
          this.playNoiseBurst(ctx, now, 850 + speed * 180, 1.8, 0.05, 0.035);
        }
        break;
      }
      case 'caliper': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 2800 + speed * 420, 4.5, 0.028, 0.045);
        }
        break;
      }
      case 'prism': {
        if (this.accumDist >= 0.065) {
          this.accumDist %= 0.065;
          // Ethereal crystal glass harmonic rising with spectrum
          const f = 440 * Math.pow(2, progress * 1.5);
          this.playTone(ctx, now, f, f * 1.005, 0.24, 0.045, 'sine');
        }
        break;
      }
      case 'scroll': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 1150 + speed * 220, 1.3, 0.06, 0.05);
        }
        break;
      }
      case 'origami': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 2300 + progress * 550, 2.2, 0.038, 0.08);
        }
        break;
      }
      case 'vinyl': {
        if (this.accumDist >= 0.035) {
          this.accumDist %= 0.035;
          this.playNoiseBurst(ctx, now, 3400 + Math.random() * 1400, 4.0, 0.015, 0.05);
          this.playTone(ctx, now, 180, 140, 0.03, 0.025, 'sine');
        }
        break;
      }
      case 'pinball': {
        if (this.accumDist >= 0.04) {
          this.accumDist %= 0.04;
          this.playTone(ctx, now, 620 + progress * 480, 460 + progress * 320, 0.024, 0.065, 'sawtooth');
          this.playNoiseBurst(ctx, now, 2200, 3.8, 0.02, 0.04);
        }
        break;
      }
      case 'cards': {
        // Rapid crisp riffle-fan card flicks!
        if (this.accumDist >= 0.038) {
          this.accumDist %= 0.038;
          this.playNoiseBurst(ctx, now, 2600 + progress * 900, 2.5, 0.018, 0.11);
          this.playTone(ctx, now, 950 + progress * 350, 420, 0.014, 0.055, 'triangle');
        }
        break;
      }
      case 'shoji': {
        if (this.accumDist >= 0.034) {
          this.accumDist %= 0.034;
          // Dry cedar wood-on-wood tatami track slide
          this.playNoiseBurst(ctx, now, 720 + speed * 190, 2.0, 0.055, 0.075);
        }
        break;
      }
      case 'subway': {
        if (this.accumDist >= 0.055) {
          this.accumDist %= 0.055;
          this.playTone(ctx, now, 520 + progress * 240, 380, 0.024, 0.07, 'triangle');
        }
        break;
      }
      case 'vault': {
        // Heavy machined steel safe tumbler clicks!
        if (this.accumDist >= 0.07) {
          this.accumDist %= 0.07;
          this.playTone(ctx, now, 1180 + progress * 260, 480, 0.022, 0.10, 'triangle');
          this.playNoiseBurst(ctx, now, 1800, 4.5, 0.018, 0.055);
        }
        break;
      }
      case 'fuse': {
        if (this.accumDist >= 0.05) {
          this.accumDist %= 0.05;
          this.playNoiseBurst(ctx, now, 2900, 3.6, 0.022, 0.06);
        }
        break;
      }
      case 'loom': {
        if (this.accumDist >= 0.055) {
          this.accumDist %= 0.055;
          this.playNoiseBurst(ctx, now, 1250 + speed * 220, 2.2, 0.036, 0.065);
          this.playTone(ctx, now, 540 + progress * 160, 320, 0.018, 0.05, 'triangle');
        }
        break;
      }
      case 'shoe_polish': {
        if (this.accumDist >= 0.032) {
          this.accumDist %= 0.032;
          this.playNoiseBurst(ctx, now, 1950 + speed * 320, 1.5, 0.055, 0.065);
        }
        break;
      }
      case 'pocket_watch': {
        // Fine Swiss escapement balance-wheel ticks!
        if (this.accumDist >= 0.038) {
          this.accumDist %= 0.038;
          this.playTone(ctx, now, 4200, 2200, 0.009, 0.075, 'triangle');
        }
        break;
      }
      case 'ceramic': {
        if (this.accumDist >= 0.038) {
          this.accumDist %= 0.038;
          this.playSweptNoise(ctx, now, 760 + progress * 300, 520 + progress * 240, 2.0, 0.06, 0.055);
        }
        break;
      }
      case 'aurora': {
        if (this.accumDist >= 0.065) {
          this.accumDist %= 0.065;
          const f = 330 * Math.pow(2, progress * 1.25);
          this.playTone(ctx, now, f, f * 1.015, 0.34, 0.04, 'sine');
        }
        break;
      }
      case 'radar': {
        if (this.accumDist >= 0.14) {
          this.accumDist %= 0.14;
          this.playTone(ctx, now, 1320, 1312, 0.22, 0.065, 'sine');
        }
        break;
      }
      case 'seismograph': {
        if (this.accumDist >= 0.028) {
          this.accumDist %= 0.028;
          this.playNoiseBurst(ctx, now, 2500 + (Math.random() - 0.5) * 900, 3.8, 0.024, 0.065);
        }
        break;
      }
      case 'hourglass': {
        if (this.accumDist >= 0.024) {
          this.accumDist %= 0.024;
          this.playNoiseBurst(ctx, now, 4600 + (Math.random() - 0.5) * 1100, 1.8, 0.038, 0.055);
        }
        break;
      }
      case 'tide': {
        if (this.accumDist >= 0.038) {
          this.accumDist %= 0.038;
          this.playSweptNoise(ctx, now, 950 + speed * 260, 460, 0.9, 0.10, 0.075);
        }
        break;
      }
      case 'bow': {
        // Warm bowed violin/cello fifth swelling with drag!
        if (this.accumDist >= 0.05) {
          this.accumDist %= 0.05;
          const f = 293.66 * Math.pow(2, progress * 0.5);
          this.playTone(ctx, now, f, f * 1.005, 0.16, 0.042, 'sawtooth');
          this.playNoiseBurst(ctx, now, 1400, 2.2, 0.06, 0.022);
        }
        break;
      }
      case 'bowling': {
        if (this.accumDist >= 0.04) {
          this.accumDist %= 0.04;
          this.playNoiseBurst(ctx, now, 280 + progress * 140, 1.6, 0.075, 0.09);
        }
        break;
      }
      case 'skateboard': {
        if (this.accumDist >= 0.024) {
          this.accumDist %= 0.024;
          this.playNoiseBurst(ctx, now, 3200 + speed * 420 + (Math.random() - 0.5) * 800, 2.6, 0.035, 0.10);
          this.playTone(ctx, now, 840 + progress * 300, 620, 0.02, 0.04, 'sawtooth');
        }
        break;
      }
      case 'curling': {
        if (this.accumDist >= 0.036) {
          this.accumDist %= 0.036;
          this.playNoiseBurst(ctx, now, 420 + speed * 140, 2.0, 0.07, 0.07);
        }
        break;
      }
      case 'chalk_cue': {
        if (this.accumDist >= 0.045) {
          this.accumDist %= 0.045;
          this.playNoiseBurst(ctx, now, 1500, 2.4, 0.04, 0.045);
        }
        break;
      }
      case 'throttle': {
        if (this.accumDist >= 0.04) {
          this.accumDist %= 0.04;
          const jetFreq = 260 + progress * 1150;
          this.playNoiseBurst(ctx, now, jetFreq, 1.4, 0.07, 0.06 + progress * 0.05);
          this.playTone(ctx, now, 180 + progress * 480, 195 + progress * 480, 0.06, 0.035, 'sawtooth');
        }
        break;
      }
      case 'nixie': {
        if (this.accumDist >= 0.075) {
          this.accumDist %= 0.075;
          this.playTone(ctx, now, 1600, 740, 0.015, 0.075, 'square');
        }
        break;
      }
      case 'morse': {
        // Authentic 750Hz CW Morse code dit/dah beeps!
        if (this.accumDist >= 0.095) {
          this.accumDist %= 0.095;
          const dur = Math.random() < 0.5 ? 0.045 : 0.095;
          this.playTone(ctx, now, 750, 750, dur, 0.07, 'sine');
        }
        break;
      }
      case 'carabiner': {
        if (this.accumDist >= 0.07) {
          this.accumDist %= 0.07;
          this.playTone(ctx, now, 2100 + progress * 400, 1200, 0.018, 0.065, 'triangle');
        }
        break;
      }
      case 'ui_glass': {
        // Silky VisionOS / Liquid Glass micro-taptic crystalline tick
        if (this.accumDist >= 0.085) {
          this.accumDist %= 0.085;
          const f = 1480 + progress * 520;
          this.playTone(ctx, now, f, f * 0.98, 0.022, 0.032, 'sine');
        }
        break;
      }
      case 'ui_soft': {
        // Warm Dieter Rams / Soft Clay muted polymer haptic tap
        if (this.accumDist >= 0.095) {
          this.accumDist %= 0.095;
          this.playTone(ctx, now, 420 + progress * 160, 220, 0.018, 0.045, 'sine');
        }
        break;
      }
      case 'ui_crisp': {
        // Ultra-crisp Linear / OP-1 precision micro-encoder tick
        if (this.accumDist >= 0.07) {
          this.accumDist %= 0.07;
          this.playTone(ctx, now, 2400 + progress * 450, 1600, 0.010, 0.045, 'triangle');
        }
        break;
      }
      case 'ui_danger': {
        // Tense rising warning pulse as thumb approaches destructive confirm
        if (this.accumDist >= 0.085) {
          this.accumDist %= 0.085;
          const f = 300 + progress * 320;
          this.playTone(ctx, now, f, f * 0.88, 0.026, 0.05 + progress * 0.035, 'triangle');
        }
        break;
      }
    }
  }

  public onComplete(preset: SoundPreset): void {
    if (!this.enabled || preset === 'none') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    switch (preset) {
      case 'tear':
        this.playNoiseBurst(ctx, now, 2600, 1.5, 0.08, 0.15);
        this.playTone(ctx, now + 0.04, 680, 920, 0.14, 0.07, 'sine');
        break;
      case 'match':
        this.playSweptNoise(ctx, now, 1100, 260, 1.1, 0.28, 0.16);
        this.playNoiseBurst(ctx, now, 3200, 2.2, 0.05, 0.10);
        this.playTone(ctx, now + 0.02, 190, 95, 0.18, 0.08, 'sine');
        break;
      case 'bolt':
        this.playTone(ctx, now, 980, 320, 0.035, 0.14, 'triangle');
        this.playTone(ctx, now + 0.038, 1650, 480, 0.045, 0.13, 'triangle');
        this.playTone(ctx, now + 0.04, 160, 72, 0.08, 0.12, 'sine');
        break;
      case 'scratch':
        this.playTone(ctx, now, 1046.5, 1046.5, 0.22, 0.075, 'sine');
        this.playTone(ctx, now + 0.055, 1318.5, 1318.5, 0.24, 0.07, 'sine');
        this.playTone(ctx, now + 0.11, 1568.0, 1568.0, 0.32, 0.065, 'triangle');
        break;
      case 'shutter':
        this.playNoiseBurst(ctx, now, 2800, 2.0, 0.022, 0.16);
        this.playTone(ctx, now, 420, 140, 0.03, 0.12, 'triangle');
        this.playNoiseBurst(ctx, now + 0.045, 4200, 2.5, 0.024, 0.14);
        this.playTone(ctx, now + 0.045, 1400, 520, 0.028, 0.09, 'triangle');
        break;
      case 'peel':
        this.playNoiseBurst(ctx, now, 2200, 1.8, 0.04, 0.08);
        this.playTone(ctx, now + 0.03, 1760, 1760, 0.28, 0.065, 'sine');
        this.playTone(ctx, now + 0.07, 2637, 2637, 0.34, 0.045, 'sine');
        break;
      case 'breaker':
        // Heavy breaker THUNK + brief 60Hz power-up hum
        this.playTone(ctx, now, 240, 68, 0.09, 0.18, 'triangle');
        this.playNoiseBurst(ctx, now, 1900, 2.0, 0.05, 0.16);
        this.playTone(ctx, now + 0.04, 120, 120, 0.32, 0.07, 'sawtooth');
        break;
      case 'fader':
        // Warm studio analog major 9th chord
        this.playTone(ctx, now, 440, 440, 0.35, 0.06, 'sine');
        this.playTone(ctx, now + 0.03, 554.37, 554.37, 0.35, 0.05, 'sine');
        this.playTone(ctx, now + 0.06, 659.25, 659.25, 0.4, 0.05, 'triangle');
        break;
      case 'highlighter':
        this.playNoiseBurst(ctx, now, 1600, 2.4, 0.045, 0.06);
        this.playTone(ctx, now + 0.02, 880, 1174, 0.12, 0.055, 'sine');
        break;
      case 'wax':
        // Deep muffled brass stamp press thud
        this.playTone(ctx, now, 165, 58, 0.11, 0.15, 'sine');
        this.playNoiseBurst(ctx, now, 680, 2.0, 0.05, 0.07);
        break;
      case 'tape':
        // Chunky plastic cassette deck mechanical play latch
        this.playTone(ctx, now, 620, 210, 0.035, 0.14, 'square');
        this.playNoiseBurst(ctx, now + 0.02, 1600, 2.2, 0.04, 0.11);
        this.playTone(ctx, now + 0.055, 340, 440, 0.16, 0.05, 'sine');
        break;
      case 'velcro':
        this.playNoiseBurst(ctx, now, 2100, 2.0, 0.09, 0.14);
        break;
      case 'curtain':
        // Warm theatrical harp shimmer
        this.playTone(ctx, now, 523.25, 523.25, 0.35, 0.055, 'sine');
        this.playTone(ctx, now + 0.05, 659.25, 659.25, 0.35, 0.05, 'sine');
        this.playTone(ctx, now + 0.10, 783.99, 783.99, 0.42, 0.05, 'sine');
        this.playTone(ctx, now + 0.15, 1046.5, 1046.5, 0.45, 0.045, 'triangle');
        break;
      case 'wiper':
        this.playSweptNoise(ctx, now, 1200, 500, 2.0, 0.11, 0.08);
        this.playTone(ctx, now + 0.05, 1320, 1760, 0.14, 0.045, 'sine');
        break;
      case 'pulltab':
        // Crisp can pop + fizzy effervescent hiss!
        this.playTone(ctx, now, 1400, 380, 0.03, 0.16, 'triangle');
        this.playSweptNoise(ctx, now + 0.02, 5800, 2400, 0.9, 0.36, 0.14);
        break;
      case 'zippo':
        // Crisp brass lighter lid clink + spark catch
        this.playTone(ctx, now, 2950, 2880, 0.24, 0.10, 'triangle');
        this.playSweptNoise(ctx, now + 0.015, 1400, 320, 1.2, 0.22, 0.14);
        break;
      case 'stamp':
        // Final double punch + ink stamp thump
        this.playNoiseBurst(ctx, now, 2800, 2.4, 0.03, 0.14);
        this.playTone(ctx, now + 0.03, 220, 82, 0.09, 0.15, 'sine');
        break;
      case 'magnet':
        this.playTone(ctx, now, 2200, 760, 0.026, 0.16, 'triangle');
        this.playTone(ctx, now + 0.012, 3600, 3540, 0.18, 0.075, 'sine');
        this.playTone(ctx, now, 190, 70, 0.07, 0.13, 'sine');
        break;
      case 'butter':
        this.playNoiseBurst(ctx, now, 1300, 1.5, 0.06, 0.06);
        this.playTone(ctx, now + 0.02, 587.33, 880, 0.16, 0.05, 'sine');
        break;
      case 'frost':
        this.playNoiseBurst(ctx, now, 4200, 2.2, 0.09, 0.11);
        this.playTone(ctx, now + 0.03, 1760, 2093, 0.22, 0.055, 'sine');
        break;
      case 'ribbon':
        this.playNoiseBurst(ctx, now, 2400, 1.4, 0.08, 0.06);
        this.playTone(ctx, now + 0.02, 659.25, 987.77, 0.24, 0.055, 'sine');
        break;
      case 'comb':
        // Sparkling music-box final arpeggio chord!
        this.playTone(ctx, now, 1046.5, 1046.5, 0.48, 0.075, 'sine');
        this.playTone(ctx, now + 0.055, 1318.51, 1318.51, 0.48, 0.07, 'sine');
        this.playTone(ctx, now + 0.11, 1567.98, 1567.98, 0.55, 0.07, 'sine');
        this.playTone(ctx, now + 0.165, 2093.0, 2093.0, 0.65, 0.065, 'triangle');
        break;
      case 'saw':
        this.playNoiseBurst(ctx, now, 1100, 1.8, 0.10, 0.13);
        this.playTone(ctx, now + 0.03, 210, 75, 0.10, 0.12, 'triangle');
        break;
      case 'roller':
        this.playNoiseBurst(ctx, now, 800, 1.4, 0.08, 0.08);
        this.playTone(ctx, now + 0.02, 440, 659.25, 0.16, 0.05, 'sine');
        break;
      case 'measure':
        this.playTone(ctx, now, 1600, 420, 0.032, 0.14, 'triangle');
        this.playNoiseBurst(ctx, now, 2800, 2.5, 0.04, 0.11);
        break;
      case 'chalk':
        this.playNoiseBurst(ctx, now, 1100, 1.1, 0.11, 0.075);
        break;
      case 'tuner':
        // Stereo lock warm FM chime
        this.playTone(ctx, now, 523.25, 523.25, 0.30, 0.065, 'sine');
        this.playTone(ctx, now + 0.04, 783.99, 783.99, 0.36, 0.06, 'sine');
        break;
      case 'floppy':
        this.playTone(ctx, now, 1450, 520, 0.028, 0.13, 'triangle');
        this.playTone(ctx, now + 0.04, 2100, 920, 0.03, 0.09, 'triangle');
        break;
      case 'typewriter':
        // Iconic bright brass typewriter margin BELL (DING!)
        this.playTone(ctx, now, 2793.8, 2786.0, 0.68, 0.11, 'sine');
        this.playTone(ctx, now, 5587.6, 5570.0, 0.34, 0.04, 'triangle');
        break;
      case 'abacus':
        this.playTone(ctx, now, 1180, 560, 0.03, 0.13, 'triangle');
        this.playTone(ctx, now + 0.045, 1380, 680, 0.032, 0.11, 'triangle');
        break;
      case 'blinds':
        this.playTone(ctx, now, 587.33, 587.33, 0.32, 0.055, 'sine');
        this.playTone(ctx, now + 0.06, 880.0, 880.0, 0.38, 0.05, 'sine');
        break;
      case 'eclipse':
        // Deep ethereal cosmic totality chord
        this.playTone(ctx, now, 130.81, 130.81, 0.55, 0.085, 'sine');
        this.playTone(ctx, now + 0.04, 392.0, 392.0, 0.55, 0.05, 'sine');
        this.playTone(ctx, now + 0.08, 1046.5, 1046.5, 0.60, 0.045, 'triangle');
        break;
      case 'zip_tie':
        this.playTone(ctx, now, 3400, 1400, 0.02, 0.12, 'square');
        this.playTone(ctx, now + 0.028, 3800, 1600, 0.022, 0.11, 'square');
        break;
      case 'syringe':
        this.playTone(ctx, now, 480, 960, 0.12, 0.075, 'sine');
        this.playTone(ctx, now + 0.06, 960, 1440, 0.18, 0.055, 'sine');
        break;
      case 'telegraph':
        // Authentic ship's brass engine-order telegraph double bell (CLANG-CLANG!)
        this.playTone(ctx, now, 1244.5, 1238.0, 0.45, 0.11, 'triangle');
        this.playTone(ctx, now + 0.14, 1244.5, 1238.0, 0.55, 0.12, 'triangle');
        this.playTone(ctx, now + 0.14, 2489.0, 2478.0, 0.30, 0.045, 'sine');
        break;
      case 'domino':
        this.playTone(ctx, now, 1620, 740, 0.025, 0.12, 'triangle');
        this.playTone(ctx, now + 0.04, 1860, 820, 0.028, 0.13, 'triangle');
        this.playTone(ctx, now + 0.085, 2120, 900, 0.032, 0.14, 'triangle');
        break;
      case 'espresso':
        this.playSweptNoise(ctx, now, 3200, 1200, 1.3, 0.24, 0.10);
        this.playTone(ctx, now + 0.06, 1568, 1540, 0.18, 0.065, 'sine');
        break;
      case 'champagne':
        // Authentic hollow champagne cork POP + bubbly fizz!
        this.playTone(ctx, now, 420, 140, 0.065, 0.20, 'sine');
        this.playNoiseBurst(ctx, now, 1200, 1.2, 0.045, 0.16);
        this.playSweptNoise(ctx, now + 0.03, 5600, 2200, 0.9, 0.36, 0.12);
        break;
      case 'tea':
        // Serene zen ceramic singing bowl chime
        this.playTone(ctx, now, 528, 527, 0.65, 0.085, 'sine');
        this.playTone(ctx, now, 1056, 1054, 0.38, 0.03, 'sine');
        break;
      case 'chocolate':
        // Crisp dark chocolate snap!
        this.playNoiseBurst(ctx, now, 2600, 2.0, 0.032, 0.16);
        this.playTone(ctx, now, 920, 280, 0.035, 0.14, 'triangle');
        break;
      case 'chronograph':
        this.playTone(ctx, now, 3600, 1900, 0.022, 0.12, 'triangle');
        this.playTone(ctx, now + 0.03, 2093, 2093, 0.20, 0.06, 'sine');
        break;
      case 'microscope':
        this.playTone(ctx, now, 1174.66, 1174.66, 0.18, 0.065, 'sine');
        this.playTone(ctx, now + 0.045, 1760.0, 1760.0, 0.24, 0.06, 'sine');
        break;
      case 'compass':
        this.playTone(ctx, now, 880, 880, 0.28, 0.065, 'sine');
        this.playTone(ctx, now + 0.05, 1318.5, 1318.5, 0.34, 0.055, 'triangle');
        break;
      case 'caliper':
        this.playTone(ctx, now, 2400, 2400, 0.075, 0.075, 'sine');
        this.playTone(ctx, now + 0.09, 3200, 3200, 0.09, 0.065, 'sine');
        break;
      case 'prism':
        // Shimmering crystal rainbow triad
        this.playTone(ctx, now, 587.33, 587.33, 0.45, 0.055, 'sine');
        this.playTone(ctx, now + 0.04, 880.0, 880.0, 0.45, 0.055, 'sine');
        this.playTone(ctx, now + 0.08, 1318.51, 1318.51, 0.50, 0.05, 'sine');
        this.playTone(ctx, now + 0.12, 1760.0, 1760.0, 0.55, 0.045, 'triangle');
        break;
      case 'scroll':
        // Expressive pentatonic guzheng pluck!
        this.playTone(ctx, now, 392.0, 390.0, 0.42, 0.09, 'triangle');
        this.playTone(ctx, now + 0.05, 587.33, 585.0, 0.48, 0.08, 'triangle');
        break;
      case 'origami':
        this.playNoiseBurst(ctx, now, 2800, 2.0, 0.05, 0.12);
        this.playTone(ctx, now + 0.02, 740, 987, 0.16, 0.055, 'sine');
        break;
      case 'vinyl':
        // Warm analog vinyl needle drop thump + mellow jazz chord
        this.playTone(ctx, now, 110, 52, 0.09, 0.15, 'sine');
        this.playNoiseBurst(ctx, now, 3200, 2.5, 0.04, 0.07);
        this.playTone(ctx, now + 0.06, 329.63, 329.63, 0.42, 0.055, 'sine');
        this.playTone(ctx, now + 0.06, 440.0, 440.0, 0.42, 0.045, 'sine');
        break;
      case 'pinball':
        // Snappy spring TWANG + retro arcade bumper chime!
        this.playTone(ctx, now, 280, 740, 0.11, 0.14, 'sawtooth');
        this.playTone(ctx, now + 0.06, 1568, 1568, 0.24, 0.09, 'triangle');
        this.playTone(ctx, now + 0.12, 2093, 2093, 0.28, 0.08, 'triangle');
        break;
      case 'cards':
        // Crisp casino clay poker chip clink!
        this.playTone(ctx, now, 2650, 2580, 0.10, 0.11, 'triangle');
        this.playTone(ctx, now + 0.038, 3420, 3360, 0.14, 0.09, 'sine');
        break;
      case 'shoji':
        // Hollow wooden sliding door frame stop thud
        this.playTone(ctx, now, 175, 76, 0.095, 0.15, 'sine');
        this.playNoiseBurst(ctx, now, 620, 2.2, 0.045, 0.08);
        break;
      case 'subway':
        // Classic Tokyo/metro NFC transit card double-beep!
        this.playTone(ctx, now, 1975.5, 1975.5, 0.065, 0.09, 'sine');
        this.playTone(ctx, now + 0.08, 2637.0, 2637.0, 0.11, 0.09, 'sine');
        break;
      case 'vault':
        // Heavy bank vault twin steel bolts slamming home!
        this.playTone(ctx, now, 210, 62, 0.12, 0.18, 'triangle');
        this.playTone(ctx, now + 0.055, 165, 54, 0.14, 0.17, 'sine');
        this.playNoiseBurst(ctx, now + 0.04, 1400, 2.2, 0.06, 0.12);
        break;
      case 'fuse':
        this.playNoiseBurst(ctx, now, 3600, 2.4, 0.04, 0.12);
        this.playTone(ctx, now + 0.02, 180, 180, 0.32, 0.06, 'sine');
        this.playTone(ctx, now + 0.04, 720, 720, 0.24, 0.045, 'sine');
        break;
      case 'loom':
        this.playTone(ctx, now, 420, 160, 0.05, 0.13, 'triangle');
        this.playNoiseBurst(ctx, now + 0.02, 1300, 2.0, 0.05, 0.08);
        break;
      case 'shoe_polish':
        this.playTone(ctx, now, 1046.5, 1318.5, 0.22, 0.06, 'sine');
        break;
      case 'pocket_watch':
        this.playTone(ctx, now, 2800, 1600, 0.028, 0.12, 'triangle');
        this.playTone(ctx, now + 0.04, 3520, 3510, 0.34, 0.065, 'sine');
        break;
      case 'ceramic':
        // Clear ringing porcelain bell tone
        this.playTone(ctx, now, 1760, 1756, 0.45, 0.075, 'sine');
        this.playTone(ctx, now, 3520, 3512, 0.22, 0.025, 'sine');
        break;
      case 'aurora':
        this.playTone(ctx, now, 392.0, 392.0, 0.55, 0.055, 'sine');
        this.playTone(ctx, now + 0.05, 587.33, 587.33, 0.55, 0.05, 'sine');
        this.playTone(ctx, now + 0.10, 880.0, 880.0, 0.62, 0.045, 'sine');
        break;
      case 'radar':
        // Double submarine sonar lock ping!
        this.playTone(ctx, now, 1568, 1560, 0.28, 0.09, 'sine');
        this.playTone(ctx, now + 0.16, 1568, 1560, 0.38, 0.09, 'sine');
        break;
      case 'seismograph':
        this.playTone(ctx, now, 680, 340, 0.04, 0.09, 'triangle');
        this.playNoiseBurst(ctx, now, 2200, 3.0, 0.04, 0.07);
        break;
      case 'hourglass':
        this.playTone(ctx, now, 1975.5, 1970, 0.36, 0.06, 'sine');
        this.playTone(ctx, now + 0.06, 2637, 2630, 0.42, 0.045, 'sine');
        break;
      case 'tide':
        this.playSweptNoise(ctx, now, 1400, 320, 0.8, 0.42, 0.11);
        break;
      case 'bow':
        this.playTone(ctx, now, 440, 440, 0.55, 0.055, 'triangle');
        this.playTone(ctx, now, 659.25, 659.25, 0.55, 0.045, 'sine');
        break;
      case 'bowling':
        // Explosive wooden bowling pin strike crash!
        this.playNoiseBurst(ctx, now, 1800, 1.1, 0.18, 0.18);
        this.playTone(ctx, now, 980, 420, 0.04, 0.13, 'triangle');
        this.playTone(ctx, now + 0.035, 1320, 560, 0.045, 0.12, 'triangle');
        this.playTone(ctx, now + 0.08, 1120, 480, 0.05, 0.10, 'triangle');
        break;
      case 'skateboard':
        // Sharp skateboard landing wheel clack!
        this.playTone(ctx, now, 460, 150, 0.04, 0.16, 'triangle');
        this.playNoiseBurst(ctx, now, 2400, 2.0, 0.045, 0.12);
        break;
      case 'curling':
        // Crisp granite curling stone CLACK!
        this.playTone(ctx, now, 1280, 460, 0.035, 0.16, 'triangle');
        this.playTone(ctx, now + 0.012, 2340, 2290, 0.14, 0.06, 'sine');
        break;
      case 'chalk_cue':
        // Crisp billiard ball break!
        this.playTone(ctx, now, 2850, 1100, 0.022, 0.16, 'triangle');
        this.playTone(ctx, now + 0.035, 3100, 1400, 0.025, 0.12, 'triangle');
        this.playTone(ctx, now + 0.068, 2500, 980, 0.025, 0.10, 'triangle');
        break;
      case 'throttle':
        // Afterburner ignition boom + high-energy turbine surge!
        this.playTone(ctx, now, 145, 58, 0.18, 0.18, 'sine');
        this.playSweptNoise(ctx, now, 620, 2800, 1.0, 0.42, 0.15);
        break;
      case 'nixie':
        this.playTone(ctx, now, 1800, 920, 0.02, 0.10, 'square');
        this.playTone(ctx, now + 0.03, 523.25, 523.25, 0.25, 0.06, 'sine');
        break;
      case 'morse':
        // Clean Morse "OK" sign-off beep
        this.playTone(ctx, now, 750, 750, 0.07, 0.085, 'sine');
        this.playTone(ctx, now + 0.11, 750, 750, 0.18, 0.085, 'sine');
        break;
      case 'carabiner':
        this.playTone(ctx, now, 2850, 1180, 0.024, 0.16, 'triangle');
        this.playTone(ctx, now + 0.028, 3900, 3820, 0.16, 0.065, 'sine');
        break;
      case 'ui_glass':
        // Crystal clear Apple-style harmonic confirmation chime
        this.playTone(ctx, now, 1174.66, 1174.66, 0.22, 0.06, 'sine');
        this.playTone(ctx, now + 0.05, 1760.0, 1760.0, 0.30, 0.055, 'sine');
        break;
      case 'ui_soft':
        // Warm minimalist tactile click + gentle fifth
        this.playTone(ctx, now, 523.25, 523.25, 0.16, 0.065, 'sine');
        this.playTone(ctx, now + 0.045, 783.99, 783.99, 0.22, 0.055, 'sine');
        break;
      case 'ui_crisp':
        // Crisp modern fintech / Linear confirmation double-tap
        this.playTone(ctx, now, 880.0, 880.0, 0.10, 0.065, 'sine');
        this.playTone(ctx, now + 0.055, 1318.51, 1318.51, 0.18, 0.065, 'sine');
        break;
      case 'ui_danger':
        // Decisive low-mid confirmation thud + subtle resolution tone
        this.playTone(ctx, now, 260, 110, 0.09, 0.13, 'triangle');
        this.playTone(ctx, now + 0.05, 520, 440, 0.14, 0.065, 'sine');
        break;
    }
  }

  private playNoiseBurst(
    ctx: AudioContext,
    when: number,
    centerFreq: number,
    q: number,
    duration: number,
    volume: number
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, when);
    filter.Q.setValueAtTime(q, when);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);

    src.start(when, Math.random() * 0.3, duration + 0.02);
  }

  private playSweptNoise(
    ctx: AudioContext,
    when: number,
    startFreq: number,
    endFreq: number,
    q: number,
    duration: number,
    volume: number
  ): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(startFreq, when);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), when + duration);
    filter.Q.setValueAtTime(q, when);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    src.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);

    src.start(when, Math.random() * 0.2, duration + 0.04);
  }

  private playTone(
    ctx: AudioContext,
    when: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    type: OscillatorType
  ): void {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), when + duration);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, when);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), when + 0.005);
    amp.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(when);
    osc.stop(when + duration + 0.01);
  }
}
