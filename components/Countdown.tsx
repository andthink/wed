"use client";

import React, { useEffect, useState } from "react";
import { weddingData } from "@/data/wedding";
import { SectionHeading } from "./SectionHeading";

interface RemainingTime {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const getRemainingTime = (target: number): RemainingTime => {
  const difference = Math.max(0, target - Date.now());

  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference / 3_600_000) % 24),
    minutes: Math.floor((difference / 60_000) % 60),
    seconds: Math.floor((difference / 1_000) % 60),
  };
};

export const Countdown: React.FC = () => {
  const target = new Date(weddingData.countdownTarget).getTime();
  const [remaining, setRemaining] = useState<RemainingTime | null>(null);

  useEffect(() => {
    setRemaining(getRemainingTime(target));

    const interval = window.setInterval(() => {
      setRemaining(getRemainingTime(target));
    }, 1_000);

    return () => window.clearInterval(interval);
  }, [target]);

  const units = [
    { value: remaining?.days ?? 0, label: "Giorni" },
    { value: remaining?.hours ?? 0, label: "Ore" },
    { value: remaining?.minutes ?? 0, label: "Minuti" },
    { value: remaining?.seconds ?? 0, label: "Secondi" },
  ];

  return (
    <section id="countdown" className="py-24 md:py-36 px-6 bg-[#292724]">
      <div className="max-w-5xl mx-auto">
        <SectionHeading
          label={weddingData.countdownLabel}
          title={weddingData.countdownHeading}
          subtitle={weddingData.countdownSubtitle}
          light
        />

        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6"
          aria-live="polite"
        >
          {units.map((unit) => (
            <div
              key={unit.label}
              className="flex min-h-32 md:min-h-40 flex-col items-center justify-center border border-[#C8B79C]/30 bg-white/[0.03] px-3"
            >
              <span className="font-serif text-4xl sm:text-5xl md:text-6xl font-light text-white tabular-nums">
                {String(unit.value).padStart(2, "0")}
              </span>
              <span className="mt-3 text-[10px] sm:text-xs uppercase tracking-[0.25em] text-[#C8B79C]">
                {unit.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
