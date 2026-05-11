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
          <div className="font-label-mono text-text-muted hidden items-center gap-1.5 text-[12px] tracking-widest sm:flex">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: budgetColor }}
            />
            BUDGET
          </div>

          {/* Track */}
          <div
            className="border-border-subtle relative h-px w-full max-w-[240px] overflow-hidden border-t"
            role="meter"
            aria-valuenow={remaining}
            aria-valuemin={0}
            aria-valuemax={total}
            aria-label={`${remaining} of ${total} tokens remaining`}
          >
            <div
              ref={barRef}
              className="absolute top-0 left-0 h-px"
              style={{
                width: `${pct}%`,
                backgroundColor: budgetColor,
                boxShadow: loading ? "none" : `0 0 6px ${budgetColor}60`,
                transition:
                  "width 0.6s cubic-bezier(0.23, 1, 0.32, 1), background-color 0.4s ease",
              }}
            />
          </div>

          {/* Remaining count */}
          <div
            className="font-label-mono text-[12px] tabular-nums"
            style={{ color: budgetColor }}
          >
            {loading ? (
              <span className="opacity-40">—</span>
            ) : (
              <span>
                {remaining}
                <span className="text-text-muted opacity-50">/{total}</span>
              </span>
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
