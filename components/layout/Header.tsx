"use client";

import React, { useEffect, useRef } from "react";
import { useBudget } from "@/hooks/useBudget";

interface HeaderProps {
  onReset: () => void;
  budgetRefreshTrigger?: number;
  hasSession: boolean; // true once user has started (step > 1 or has data)
}

export default function Header({
  onReset,
  budgetRefreshTrigger,
  hasSession,
}: HeaderProps) {
  const { remaining, total, loading } = useBudget(budgetRefreshTrigger);
  const pct = Math.max(0, Math.min(100, (remaining / total) * 100));
  const barRef = useRef<HTMLDivElement>(null);

  // Animate bar on change
  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.width = `${pct}%`;
    }
  }, [pct]);

  const budgetColor =
    pct > 30 ? "var(--color-accent-gold)" : pct > 10 ? "#d97706" : "#e05a3a";

  return (
    <header className="border-border-subtle bg-bg-primary/95 fixed top-0 right-0 left-0 z-30 h-14 border-b backdrop-blur-sm md:left-20">
      <div className="flex h-full items-center justify-between px-6">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <span
            className="font-label-mono text-text-muted text-sm tracking-[0.25em] uppercase sm:text-base"
            aria-label="PromptOptima AI"
          >
            <span className="text-accent-gold">PROMPT</span>
            <span className="opacity-80">OPTIMA</span>
          </span>
          <span className="text-border-subtle font-label-mono text-sm">/</span>
          <span className="font-label-mono text-label-mono text-text-muted text-sm tracking-[0.15em] uppercase opacity-80">
            ALPHA
          </span>
        </div>

        {/* Center: Budget Meter */}
        <div className="flex flex-1 items-center justify-center gap-4 px-8">
          {/* Label */}
          <div className="font-label-mono text-text-muted hidden items-center gap-2 text-[11px] tracking-[0.2em] uppercase sm:flex">
            <span className="relative flex h-2 w-2 items-center justify-center">
              <span
                className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-40"
                style={{ backgroundColor: budgetColor }}
              />
              <span
                className="relative inline-flex h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: budgetColor }}
              />
            </span>
            SYS.BUDGET
          </div>

          {/* Track */}
          <div
            className="bg-bg-secondary border-border-subtle relative h-2 w-full max-w-[240px] overflow-hidden rounded-sm border"
            role="meter"
            aria-valuenow={Math.max(0, remaining)}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label={`${Math.round(pct)}% remaining`}
          >
            {/* Grid pattern background for brutalist vibe */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(90deg, var(--color-border-subtle) 1px, transparent 1px)",
                backgroundSize: "10px 100%",
              }}
            />

            {/* The fill bar */}
            <div
              ref={barRef}
              className="absolute top-0 left-0 h-full"
              style={{
                width: `${pct}%`,
                backgroundColor: budgetColor,
                boxShadow: loading
                  ? "none"
                  : `inset 0 0 4px rgba(255,255,255,0.2), 0 0 10px ${budgetColor}40`,
                transition:
                  "width 0.8s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.4s ease",
              }}
            >
              {/* Scanline effect on the fill */}
              <div className="absolute inset-0 bg-linear-to-b from-white/10 to-transparent" />
            </div>
          </div>

          {/* Remaining count */}
          <div
            className="font-label-mono text-[11px] tracking-widest tabular-nums"
            style={{
              color: budgetColor,
              textShadow: `0 0 12px ${budgetColor}40`,
            }}
          >
            {loading ? (
              <span className="animate-pulse opacity-40">CALC...</span>
            ) : (
              <div className="flex flex-col leading-none sm:flex-row sm:items-center sm:gap-1.5">
                <span className="text-[13px]">{Math.round(pct)}%</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Reset */}
        <div className="flex items-center">
          {hasSession && (
            <button
              onClick={onReset}
              className="border-border-subtle text-text-muted font-label-mono hover:border-status-error hover:text-status-error group flex items-center gap-1.5 border px-3 py-1.5 text-[10px] tracking-widest uppercase transition-all duration-200"
              aria-label="Reset all data and start over"
            >
              <span className="material-symbols-outlined text-[12px] transition-transform duration-300 group-hover:rotate-180">
                restart_alt
              </span>
              <span className="hidden sm:inline">START OVER</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
