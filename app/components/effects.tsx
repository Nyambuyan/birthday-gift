"use client";

import { useEffect, useRef } from "react";

const PALETTE = ["#ff5c8a", "#ffd166", "#7bdff2", "#b388ff", "#ffffff", "#ff9e6d"];

/* ---------------- Confetti ---------------- */

export function fireConfetti(opts: { x?: number; y?: number; count?: number } = {}) {
  window.dispatchEvent(new CustomEvent("confetti", { detail: opts }));
}

type Bit = {
  x: number; y: number; vx: number; vy: number;
  r: number; vr: number; w: number; h: number;
  color: string; life: number; round: boolean;
};

export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let bits: Bit[] = [];
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      bits = bits.filter((b) => b.life > 0 && b.y < window.innerHeight + 40);
      for (const b of bits) {
        b.vy += 0.22;
        b.vx *= 0.985;
        b.vy *= 0.985;
        b.x += b.vx;
        b.y += b.vy;
        b.r += b.vr;
        b.life -= 1;
        ctx.save();
        ctx.globalAlpha = Math.min(1, b.life / 40);
        ctx.translate(b.x, b.y);
        ctx.rotate(b.r);
        ctx.fillStyle = b.color;
        if (b.round) {
          ctx.beginPath();
          ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.r * 2)));
        }
        ctx.restore();
      }
      raf = bits.length ? requestAnimationFrame(loop) : 0;
    };

    const onBurst = (e: Event) => {
      const d = (e as CustomEvent).detail ?? {};
      const x = d.x ?? window.innerWidth / 2;
      const y = d.y ?? window.innerHeight / 2;
      const n = d.count ?? 140;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 4 + Math.random() * 10;
        bits.push({
          x, y,
          vx: Math.cos(a) * s,
          vy: Math.sin(a) * s - 6,
          r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
          w: 6 + Math.random() * 6, h: 10 + Math.random() * 8,
          color: PALETTE[(Math.random() * PALETTE.length) | 0],
          life: 140 + Math.random() * 80,
          round: Math.random() < 0.25,
        });
      }
      if (!raf) raf = requestAnimationFrame(loop);
    };

    window.addEventListener("confetti", onBurst);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("confetti", onBurst);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}

/* ---------------- Starry sky ---------------- */

export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;
    let stars: { x: number; y: number; r: number; p: number; s: number }[] = [];
    let shooting: { x: number; y: number; vx: number; vy: number; life: number } | null = null;

    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      const count = Math.floor((window.innerWidth * window.innerHeight) / 5000);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.4 + 0.2,
        p: Math.random() * Math.PI * 2,
        s: 0.01 + Math.random() * 0.03,
      }));
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const s of stars) {
        s.p += s.s;
        ctx.globalAlpha = 0.35 + Math.sin(s.p) * 0.35 + 0.3;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!shooting && Math.random() < 0.004) {
        shooting = { x: Math.random() * window.innerWidth * 0.7, y: Math.random() * 200, vx: 9, vy: 4, life: 45 };
      }
      if (shooting) {
        const g = ctx.createLinearGradient(shooting.x, shooting.y, shooting.x - shooting.vx * 10, shooting.y - shooting.vy * 10);
        g.addColorStop(0, "rgba(255,255,255,0.9)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = shooting.life / 45;
        ctx.strokeStyle = g;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - shooting.vx * 10, shooting.y - shooting.vy * 10);
        ctx.stroke();
        shooting.x += shooting.vx;
        shooting.y += shooting.vy;
        if (--shooting.life <= 0) shooting = null;
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}

/* ---------------- Fireworks ---------------- */

export function Fireworks() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; hue: number; rocket?: boolean; ty?: number };
    let parts: P[] = [];
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const launch = () => {
      const w = window.innerWidth, h = window.innerHeight;
      parts.push({
        x: w * (0.15 + Math.random() * 0.7), y: h, vx: (Math.random() - 0.5) * 2, vy: -(9 + Math.random() * 4),
        life: 999, max: 999, hue: Math.random() * 360, rocket: true, ty: h * (0.15 + Math.random() * 0.3),
      });
    };
    const timer = setInterval(launch, 650);
    launch();

    const loop = () => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = "lighter";
      const born: P[] = [];
      parts = parts.filter((p) => {
        if (p.rocket) {
          p.x += p.vx; p.y += p.vy; p.vy += 0.12;
          ctx.fillStyle = `hsl(${p.hue},100%,75%)`;
          ctx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3);
          if (p.y <= p.ty! || p.vy >= 0) {
            const n = 70;
            for (let i = 0; i < n; i++) {
              const a = (i / n) * Math.PI * 2;
              const s = 2 + Math.random() * 4;
              born.push({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 70, max: 70, hue: p.hue + Math.random() * 40 - 20 });
            }
            return false;
          }
          return true;
        }
        p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.05; p.life--;
        ctx.fillStyle = `hsla(${p.hue},100%,65%,${p.life / p.max})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();
        return p.life > 0;
      });
      parts.push(...born);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
}

/* ---------------- Music (synthesised, no audio files needed) ---------------- */

const MELODY: [string, number][] = [
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
  ["G4", 0.75], ["G4", 0.25], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
  ["G4", 0.75], ["G4", 0.25], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
  ["F5", 0.75], ["F5", 0.25], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 3],
];

function freq(n: string) {
  const step = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[n[0] as "C"];
  const midi = 12 * (Number(n.slice(-1)) + 1) + step;
  return 440 * 2 ** ((midi - 69) / 12);
}

export class MusicBox {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private next = 0;
  private audio: HTMLAudioElement | null = null;
  playing = false;

  /** `src` = your own song file (e.g. "/music/song.mp3"). Empty → built-in melody. */
  constructor(private src?: string) {}

  start() {
    if (this.src) {
      this.audio ??= Object.assign(new Audio(this.src), { loop: true, volume: 0.7 });
      this.audio.play().catch(() => {
        // file missing or unreadable → fall back to the built-in melody
        this.src = undefined;
        this.audio = null;
        if (this.playing) this.start();
      });
      this.playing = true;
      return;
    }
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.12;
      this.master.connect(this.ctx.destination);
      this.loop();
    }
    this.ctx.resume();
    this.playing = true;
  }

  stop() {
    this.audio?.pause();
    this.ctx?.suspend();
    this.playing = false;
  }

  private loop = () => {
    const ctx = this.ctx!;
    if (ctx.state !== "running" && this.next > 0) {
      this.timer = setTimeout(this.loop, 400);
      return;
    }
    const beat = 0.42;
    let t = Math.max(ctx.currentTime + 0.1, this.next);
    for (const [note, len] of MELODY) {
      const dur = len * beat;
      for (const [mult, vol, type] of [[1, 1, "triangle"], [2, 0.25, "sine"]] as const) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq(note) * mult;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.95 + 0.2);
        osc.connect(g).connect(this.master!);
        osc.start(t);
        osc.stop(t + dur + 0.3);
      }
      t += dur;
    }
    this.next = t + beat * 3;
    this.timer = setTimeout(this.loop, Math.max(200, (this.next - ctx.currentTime - 1) * 1000));
  };

  dispose() {
    if (this.timer) clearTimeout(this.timer);
    this.audio?.pause();
    this.ctx?.close();
  }
}
