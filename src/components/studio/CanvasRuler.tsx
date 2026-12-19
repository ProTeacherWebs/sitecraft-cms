"use client";

import React from "react";
import type { Breakpoint } from "@/types/sitecraft";

interface CanvasRulerProps {
  breakpoint: Breakpoint;
}

const WIDTH_BY_BP: Record<Breakpoint, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
};

export function CanvasRuler({ breakpoint }: CanvasRulerProps) {
  const activeWidth = WIDTH_BY_BP[breakpoint];
  const marks = [390, 768, 1024, 1280];

  return (
    <div
      data-testid="canvas-ruler"
      className="h-[28px] shrink-0 bg-[#1a1816] border-b border-[var(--studio-border)] px-3 flex items-center justify-between text-[10px] font-mono tabular-nums text-[var(--studio-ink-muted)] select-none"
    >
      <div className="flex items-center gap-3 overflow-hidden">
        <span className="text-[var(--studio-ink)] font-semibold">
          {breakpoint.toUpperCase()} · {activeWidth}px
        </span>
        <div className="hidden sm:flex items-center gap-2 border-l border-[var(--studio-border)] pl-3">
          {marks.map((m) => (
            <span
              key={m}
              className={`px-1.5 py-0.5 rounded-[2px] ${
                m === activeWidth
                  ? "bg-[var(--studio-accent)] text-[var(--studio-accent-ink)] font-semibold"
                  : "text-[var(--studio-ink-dim)]"
              }`}
            >
              {m}
            </span>
          ))}
        </div>
      </div>

      {/* Архитектурная шкала делений */}
      <div className="hidden lg:flex items-end gap-[18px] h-full pb-0.5 opacity-70" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center">
            <span className="text-[9px] leading-none text-[var(--studio-ink-dim)] mb-0.5">
              {i % 2 === 0 ? i * 100 : ""}
            </span>
            <span className={`w-px ${i % 2 === 0 ? "h-2 bg-[#6d655b]" : "h-1 bg-[#433f3a]"}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
