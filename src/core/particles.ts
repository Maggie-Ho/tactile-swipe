import type { Particle, ParticleEmitterAPI } from './types';

/**
 * Lightweight 2D Canvas physics overlay for crumbs, paper shreds,
 * metallic glints, and sparks that can spill freely outside the pill bounds.
 */
export class ParticleSystem implements ParticleEmitterAPI {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private dpr = 1;
  private width = 0;
  private height = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not acquire 2D context for ParticleSystem');
    }
    this.ctx = ctx;
  }

  public resize(width: number, height: number, dpr: number): void {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
  }

  public spawn(p: Omit<Particle, 'life'>): void {
    if (this.particles.length > 220) {
      this.particles.shift();
    }
    this.particles.push({ ...p, life: 0 });
  }

  public clear(): void {
    this.particles = [];
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  public hasActiveParticles(): boolean {
    return this.particles.length > 0;
  }

  public stepAndRender(dtRaw: number): void {
    const dt = Math.min(0.05, Math.max(0.001, dtRaw));
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.particles.length === 0) return;

    const alive: Particle[] = [];
    for (const p of this.particles) {
      p.life += dt;
      if (p.life >= p.maxLife) continue;

      if (!p.settled) {
        p.vy += p.gravity * dt;
        const damp = Math.exp(-p.drag * dt);
        p.vx *= damp;
        p.vy *= damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.vAngle * dt;
        p.vAngle *= damp;

        if (p.floorY !== undefined && p.y >= p.floorY) {
          p.y = p.floorY;
          p.vy = -p.vy * 0.18;
          p.vx *= 0.45;
          p.vAngle *= 0.35;
          if (Math.abs(p.vy) < 12 && Math.abs(p.vx) < 10) {
            p.settled = true;
            p.vx = 0;
            p.vy = 0;
            p.vAngle = 0;
          }
        }
      }

      const t = p.life / p.maxLife;
      const fade = t > 0.72 ? 1 - (t - 0.72) / 0.28 : 1;
      const alpha = p.alpha * Math.max(0, Math.min(1, fade));

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = alpha;

      if (p.shape === 'crumb') {
        // Rolled rubber eraser shaving (tiny curved capsule with soft drop shadow)
        if (p.shadowColor) {
          ctx.fillStyle = p.shadowColor;
          ctx.beginPath();
          ctx.ellipse(0.6, 1.3, p.length * 0.52, p.size * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.roundRect(-p.length * 0.5, -p.size * 0.5, p.length, p.size, p.size * 0.48);
        ctx.fill();
      } else if (p.shape === 'shred') {
        // Irregular paper fiber / confetti bit
        if (p.shadowColor) {
          ctx.fillStyle = p.shadowColor;
          ctx.fillRect(-p.length * 0.45 + 0.8, -p.size * 0.45 + 1.4, p.length, p.size);
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(-p.length * 0.5, -p.size * 0.4);
        ctx.lineTo(p.length * 0.45, -p.size * 0.55);
        ctx.lineTo(p.length * 0.5, p.size * 0.45);
        ctx.lineTo(-p.length * 0.4, p.size * 0.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'ember') {
        // Hot matchstick spark oriented along velocity with soft orange bloom + white-hot core
        const speed = Math.hypot(p.vx, p.vy);
        const dirAngle = speed > 4 ? Math.atan2(p.vy, p.vx) : p.angle;
        ctx.rotate(dirAngle - p.angle);
        const streak = Math.min(p.length * 1.9, Math.max(p.size * 1.4, speed * 0.032));

        // Soft amber halo
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 2.4);
        grad.addColorStop(0, p.color);
        grad.addColorStop(0.45, 'rgba(255, 130, 32, 0.55)');
        grad.addColorStop(1, 'rgba(255, 90, 10, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 2.4, 0, Math.PI * 2);
        ctx.fill();

        // Incandescent white-gold filament core
        ctx.fillStyle = '#FFF9DF';
        ctx.beginPath();
        ctx.roundRect(-streak * 0.65, -p.size * 0.32, streak, p.size * 0.64, p.size * 0.32);
        ctx.fill();
      } else if (p.shape === 'flake') {
        // Tumbling metallic silver scratch-off foil chip that flashes as it rotates
        const shimmer = 0.5 + 0.5 * Math.cos(p.angle * 2.2);
        if (p.shadowColor) {
          ctx.fillStyle = p.shadowColor;
          ctx.fillRect(-p.length * 0.45 + 0.6, -p.size * 0.45 + 1.1, p.length, p.size);
        }
        const lum = Math.round(165 + shimmer * 82);
        ctx.fillStyle = `rgb(${lum}, ${lum + 3}, ${Math.min(255, lum + 8)})`;
        ctx.beginPath();
        ctx.moveTo(-p.length * 0.52, -p.size * 0.38);
        ctx.lineTo(p.length * 0.42, -p.size * 0.54);
        ctx.lineTo(p.length * 0.54, p.size * 0.36);
        ctx.lineTo(-p.length * 0.35, p.size * 0.52);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'bubble') {
        // Translucent fizzy soda bubble with tiny bright specular rim
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.1;
        ctx.fillStyle = 'rgba(225, 248, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(-p.size * 0.16, -p.size * 0.16, p.size * 0.14, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'chad') {
        // Crisp circular ticket-punch paper cutout with soft drop shadow
        if (p.shadowColor) {
          ctx.fillStyle = p.shadowColor;
          ctx.beginPath();
          ctx.arc(0.7, 1.3, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'droplet') {
        // Water droplet flung off windshield wiper
        const spd = Math.hypot(p.vx, p.vy);
        const dirA = spd > 5 ? Math.atan2(p.vy, p.vx) : p.angle;
        ctx.rotate(dirA - p.angle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.length * 0.55, p.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(p.length * 0.15, -p.size * 0.1, p.size * 0.15, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 'glint') {
        // 4-point brass star glint
        ctx.fillStyle = p.color;
        const r = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.quadraticCurveTo(0, 0, r, 0);
        ctx.quadraticCurveTo(0, 0, 0, r);
        ctx.quadraticCurveTo(0, 0, -r, 0);
        ctx.quadraticCurveTo(0, 0, 0, -r);
        ctx.fill();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      alive.push(p);
    }

    this.particles = alive;
  }
}
