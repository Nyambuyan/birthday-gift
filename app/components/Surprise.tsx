"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { config } from "../birthday.config";
import { Confetti, MusicBox, Stars } from "./effects";
import {
  BalloonScene, CakeScene, CountdownScene, EnvelopeScene,
  FinaleScene, LetterScene, MemoriesScene, RevealScene,
} from "./scenes";

const STEPS = 8;

export default function Surprise() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const music = useRef<MusicBox | null>(null);

  const next = useCallback(() => setStep((s) => Math.min(s + 1, STEPS - 1)), []);

  useEffect(() => () => music.current?.dispose(), []);

  const startMusic = () => {
    music.current ??= new MusicBox(config.music);
    music.current.start();
    setPlaying(true);
  };
  const toggleMusic = () => {
    if (playing) {
      music.current?.stop();
      setPlaying(false);
    } else startMusic();
  };

  const scenes = [
    <EnvelopeScene key="env" onNext={next} onOpen={startMusic} />,
    <CountdownScene key="cd" onNext={next} />,
    <RevealScene key="rev" onNext={next} />,
    <CakeScene key="cake" onNext={next} />,
    <BalloonScene key="bal" onNext={next} />,
    <MemoriesScene key="mem" onNext={next} />,
    <LetterScene key="let" onNext={next} />,
    <FinaleScene key="fin" onRestart={() => setStep(0)} />,
  ];

  return (
    <main className="night relative min-h-dvh overflow-hidden text-white">
      <Stars />
      <Confetti />

      {step > 0 && (
        <div className="fixed left-1/2 top-5 z-30 flex -translate-x-1/2 gap-1.5">
          {Array.from({ length: STEPS - 1 }, (_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${i < step ? "w-6 bg-pink-300" : "w-1.5 bg-white/25"}`}
            />
          ))}
        </div>
      )}

      {step > 0 && (
        <button
          onClick={toggleMusic}
          aria-label={playing ? "Mute music" : "Play music"}
          className="fixed right-4 top-4 z-30 grid h-10 w-10 place-items-center rounded-full bg-white/10 text-lg backdrop-blur hover:bg-white/20"
        >
          {playing ? "🔊" : "🔇"}
        </button>
      )}

      <div key={step} className="scene-enter relative z-10 flex min-h-dvh items-center justify-center px-6 py-20">
        {scenes[step]}
      </div>
    </main>
  );
}
