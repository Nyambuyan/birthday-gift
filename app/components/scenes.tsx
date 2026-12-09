"use client";

import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { config, type Photo } from "../birthday.config";
import { fireConfetti, Fireworks } from "./effects";

type SceneProps = { onNext: () => void };

function NextButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="btn-glow rise-in mt-8">
      {children}
    </button>
  );
}

/* 1 ── Envelope ─────────────────────────────────────────── */

export function EnvelopeScene({ onNext, onOpen }: SceneProps & { onOpen: () => void }) {
  const [open, setOpen] = useState(false);

  const handle = () => {
    if (open) return;
    setOpen(true);
    onOpen();
    setTimeout(onNext, 2200);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="rise-in mb-10 text-xl uppercase tracking-[0.35em] text-pink-200/80">
        Хэн нэгнээс мэндчилгээ ирсэн байна 
      </p>
      <button onClick={handle} aria-label="Open the envelope" className={`envelope ${open ? "is-open" : "float"}`}>
        <span className="env-back" />
        <span className="env-letter">
          <span className="font-script text-2xl text-rose-500">For {config.name}</span>
          <span className="mt-1 text-xs text-rose-400">with love 💌</span>
        </span>
        <span className="env-front" />
        <span className="env-flap" />
        <span className="env-seal">♥</span>
      </button>
      <p className={`mt-10 text-pink-100/70 transition-opacity ${open ? "opacity-0" : "pulse-soft"}`}>
        Нээж үзэхийн тулд дарна уу
      </p>
    </div>
  );
}

/* 2 ── Countdown ────────────────────────────────────────── */

export function CountdownScene({ onNext }: SceneProps) {
  const [n, setN] = useState(3);

  useEffect(() => {
    if (n === 0) {
      const t = setTimeout(onNext, 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setN(n - 1), 900);
    return () => clearTimeout(t);
  }, [n, onNext]);

  return (
    <div className="text-center">
      <div key={n} className="count-pop font-script text-[9rem] leading-none text-gold">
        {n > 0 ? n : "🎉"}
      </div>
      <p className="mt-6 text-pink-100/70">Get ready…</p>
    </div>
  );
}

/* 3 ── Big reveal ───────────────────────────────────────── */

export function RevealScene({ onNext }: SceneProps) {
  useEffect(() => {
    const w = window.innerWidth, h = window.innerHeight;
    fireConfetti({ x: w / 2, y: h * 0.45, count: 200 });
    const a = setTimeout(() => fireConfetti({ x: w * 0.15, y: h * 0.7 }), 400);
    const b = setTimeout(() => fireConfetti({ x: w * 0.85, y: h * 0.7 }), 700);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  const word = "Happy Birthday";

  return (
    <div className="text-center">
      <h1 className="text-5xl font-bold tracking-tight sm:text-7xl" aria-label={word}>
        {word.split("").map((c, i) => (
          <span key={i} className="bounce-letter inline-block" style={{ animationDelay: `${i * 60}ms` }}>
            {c === " " ? " " : c}
          </span>
        ))}
      </h1>
      <p className="shimmer font-script mt-4 text-6xl sm:text-8xl">Хайрт { config.name}!</p>
      <p className="rise-in mt-6 text-pink-100/80" style={{ animationDelay: "1.2s" }}>
       Чамд зориулж бяцхан бэлэг бэлдсэн. 
      </p>
      <NextButton onClick={onNext}>Нээж үзэх →</NextButton>
    </div>
  );
}

/* 4 ── Cake: blow out the candles ───────────────────────── */

export function CakeScene({ onNext }: SceneProps) {
  const [lit, setLit] = useState<boolean[]>(() => Array(config.candles).fill(true));
  const [listening, setListening] = useState(false);
  const stopMic = useRef<() => void>(() => {});
  const allOut = lit.every((l) => !l);

  const blow = (i: number) => setLit((prev) => prev.map((l, j) => (j === i ? false : l)));

  useEffect(() => {
    if (!allOut) return;
    stopMic.current();
    const w = window.innerWidth;
    fireConfetti({ x: w / 2, y: window.innerHeight * 0.4, count: 180 });
  }, [allOut]);

  useEffect(() => () => stopMic.current(), []);

  const enableMic = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      let raf = 0, loud = 0;
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const vol = data.reduce((s, v) => s + v, 0) / data.length;
        loud = vol > 55 ? loud + 1 : 0;
        if (loud > 4) {
          loud = 0;
          setLit((prev) => {
            const i = prev.indexOf(true);
            return i < 0 ? prev : prev.map((l, j) => (j === i ? false : l));
          });
        }
        raf = requestAnimationFrame(tick);
      };
      tick();
      setListening(true);
      stopMic.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((t) => t.stop());
        ctx.close();
      };
    } catch {
      alert("Микрофон болохгүй байвал дараад унтраагаарай!");
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="rise-in font-script text-5xl text-pink-100">
        {allOut ? "Хүсэл бүхэн нь биелнээ✨" : "Хүслээ бодоод лаагаа үлээгээрэй!"}
      </h2>
      <p className="mt-2 text-sm text-pink-100/60">
        {allOut ? "" : "Дараад унтрааж болно, эсвэл микрофон ашиглаж үлээгээрэй."}
      </p>

      <div className="cake mt-16">
        <div className="candles">
          {lit.map((on, i) => (
            <button key={i} className="candle" onClick={() => blow(i)} aria-label={`Candle ${i + 1}`}>
              {on ? <span className="flame" /> : <span className="smoke" />}
            </button>
          ))}
        </div>
        <div className="tier tier-top"><span className="drip" /></div>
        <div className="tier tier-bottom"><span className="sprinkles" /></div>
        <div className="plate" />
      </div>

      {!allOut && !listening && (
        <button onClick={enableMic} className="mt-10 text-md text-pink-200 underline-offset-4 hover:underline">
          🎤 Микрофон ашиглаж үлээх
        </button>
      )}
      {listening && !allOut && <p className="pulse-soft mt-10 text-sm text-pink-200">Listening… blow! 🌬️</p>}
      {allOut && <NextButton onClick={onNext}>Next surprise →</NextButton>}
    </div>
  );
}

/* 5 ── Balloons ─────────────────────────────────────────── */

const BALLOON_COLORS = ["#ff5c8a", "#ffd166", "#7bdff2", "#b388ff", "#ff9e6d", "#7cf2b0"];

export function BalloonScene({ onNext }: SceneProps) {
  const msgs = config.balloonMessages;
  const [popped, setPopped] = useState<boolean[]>(() => msgs.map(() => false));
  const [open, setOpen] = useState<number | null>(null);
  const done = popped.every(Boolean);

  const pop = (i: number, e: React.MouseEvent) => {
    if (popped[i]) return;
    fireConfetti({ x: e.clientX, y: e.clientY, count: 40 });
    setPopped((p) => p.map((v, j) => (j === i ? true : v)));
    setTimeout(() => setOpen(i), 250);
  };

  return (
    <div className="flex w-full max-w-3xl flex-col items-center text-center">
      <h2 className="rise-in font-script text-5xl text-pink-100">Pop the balloons</h2>
      <p className="mt-2 text-sm text-pink-100/60">
         · {popped.filter(Boolean).length}/{msgs.length}
      </p>

      <div className="mt-10 grid w-full grid-cols-3 gap-y-8 sm:grid-cols-6">
        {msgs.map((_, i) => (
          <div key={i} className="flex justify-center" style={{ marginTop: (i % 2) * 40 }}>
            <button
              onClick={(e) => pop(i, e)}
              aria-label={`Balloon ${i + 1}`}
              className={`balloon ${popped[i] ? "popped" : ""}`}
              style={{ "--c": BALLOON_COLORS[i % BALLOON_COLORS.length], animationDelay: `${i * -0.7}s` } as React.CSSProperties}
            />
          </div>
        ))}
      </div>

      {done && open === null && <NextButton onClick={onNext}>Keep going →</NextButton>}

      {open !== null && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-6 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <div className="note-card" onClick={(e) => e.stopPropagation()}>
            <span className="text-xs uppercase tracking-widest text-rose-400">Note {open + 1}</span>
            <p className="font-script mt-3 text-3xl leading-snug text-rose-900">{msgs[open]}</p>
            <button onClick={() => setOpen(null)} className="mt-6 rounded-full bg-rose-500 px-5 py-2 text-sm font-semibold text-white">
              Aww 🥹
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* 6 ── Memories (swipeable polaroids) ───────────────────── */

export function MemoriesScene({ onNext }: SceneProps) {
  const photos = config.photos as Photo[];
  const [idx, setIdx] = useState(0);
  const [drag, setDrag] = useState({ x: 0, active: false, flying: 0 });
  const start = useRef(0);
  const done = idx >= photos.length;

  const down = (e: RPointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    start.current = e.clientX;
    setDrag({ x: 0, active: true, flying: 0 });
  };
  const move = (e: RPointerEvent) => drag.active && setDrag((d) => ({ ...d, x: e.clientX - start.current }));
  const up = () => {
    if (Math.abs(drag.x) > 90) fly(Math.sign(drag.x));
    else setDrag({ x: 0, active: false, flying: 0 });
  };
  const fly = (dir: number) => {
    setDrag({ x: dir * 600, active: false, flying: dir });
    setTimeout(() => {
      setIdx((i) => i + 1);
      setDrag({ x: 0, active: false, flying: 0 });
    }, 320);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <h2 className="rise-in font-script text-5xl text-pink-100">Бидний амьдралын аялал</h2>
      <p className="mt-2 text-sm text-pink-100/60">
        {done ? "Ирээдүйд бүр илүүг 💞" : `Swipe the photo · ${idx + 1}/${photos.length}`}
      </p>

      <div className="relative mt-10 h-[380px] w-[280px]">
        {photos.map((p, i) => {
          if (i < idx) return null;
          const depth = i - idx;
          const top = depth === 0;
          const tilt = ((i * 37) % 11) - 5;
          const style: React.CSSProperties = top
            ? { transform: `translateX(${drag.x}px) rotate(${tilt + drag.x / 15}deg)`, transition: drag.active ? "none" : "transform .32s ease", zIndex: 100 }
            : { transform: `translateY(${depth * 6}px) rotate(${tilt}deg) scale(${1 - depth * 0.03})`, zIndex: 100 - depth, transition: "transform .32s ease" };
          return (
            <div
              key={i}
              className="polaroid absolute inset-0 touch-none select-none"
              style={style}
              onPointerDown={top ? down : undefined}
              onPointerMove={top ? move : undefined}
              onPointerUp={top ? up : undefined}
              onDoubleClick={top ? () => fly(1) : undefined}
            >
              <div className="photo" style={{ background: `linear-gradient(135deg, ${p.colors[0]}, ${p.colors[1]})` }}>
                {p.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.src} alt={p.caption} draggable={false} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-7xl">{p.emoji}</span>
                )}
              </div>
              <p className="font-script mt-3 text-2xl text-stone-700">{p.caption}</p>
            </div>
          );
        })}
        {done && (
          <div className="rise-in absolute inset-0 flex items-center justify-center text-7xl">📸</div>
        )}
      </div>

      {!done ? (
        <button onClick={() => fly(1)} className="mt-8 text-sm text-pink-200 hover:underline">
          Дараагийнх →
        </button>
      ) : (
        <NextButton onClick={onNext}>Дараагийнх →</NextButton>
      )}
    </div>
  );
}

/* 7 ── Letter (typewriter) ──────────────────────────────── */

export function LetterScene({ onNext }: SceneProps) {
  const full = config.letter.join("\n\n");
  const [n, setN] = useState(0);
  const done = n >= full.length;

  useEffect(() => {
    if (done) return;
    const c = full[n];
    const delay = c === "." || c === "," || c === "—" ? 180 : c === "\n" ? 260 : 28;
    const t = setTimeout(() => setN(n + 1), delay);
    return () => clearTimeout(t);
  }, [n, done, full]);

  return (
    <div className="flex w-full max-w-lg flex-col items-center">
      <div className="letter-paper rise-in w-full">
        <p className="font-script text-3xl text-rose-600">{config.letterGreeting.replace("{name}", config.name)}</p>
        <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-stone-700">
          {full.slice(0, n)}
          {!done && <span className="caret">|</span>}
        </p>
        {done && (
          <p className="rise-in font-script mt-6 text-right text-2xl text-rose-600">
            {config.letterSignoff}<br />{config.from} ♥
          </p>
        )}
      </div>
      {done ? (
        <NextButton onClick={onNext}>🎆 Эцэст нь</NextButton>
      ) : (
        <button onClick={() => setN(full.length)} className="mt-6 text-sm text-pink-200/70 hover:underline">
          Алгасах
        </button>
      )}
    </div>
  );
}

/* 8 ── Finale ───────────────────────────────────────────── */

export function FinaleScene({ onRestart }: { onRestart: () => void }) {
  return (
    <>
      <Fireworks />
      <div className="relative text-center">
        <p className="rise-in text-sm uppercase tracking-[0.4em] text-pink-200/80">Өнөөдөр зөвхөн чиний өдөр шүү</p>
        <h1 className="shimmer font-script mt-4 text-7xl sm:text-9xl">Happy Birthday</h1>
        <p className="font-script mt-2 text-5xl text-white">{config.name} 🎂</p>
        <p className="rise-in mx-auto mt-6 max-w-md text-pink-100/80" style={{ animationDelay: ".8s" }}>
          Энэ бүх салютыг нийлүүлсэн ч миний чамайг гэх хайр илүү Хайртайшүү❤❣
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <button onClick={() => fireConfetti({ count: 250 })} className="btn-glow">🎉 Салют буудуулах</button>
          <button onClick={onRestart} className="rounded-full border border-white/30 px-6 py-3 text-sm text-white hover:bg-white/10">
            ↺ Дахин үзэх
          </button>
        </div>
      </div>
    </>
  );
}
