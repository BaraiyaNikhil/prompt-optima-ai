import React, { useState, useEffect, useRef } from "react";
import type { OptimizeResponse } from "@/types/api";
import { db } from "@/lib/db";

interface ResultPanelProps {
  result: OptimizeResponse;
  targetModel: string;
  outputType: string;
  onReset: () => void;
}

export default function ResultPanel({
  result,
  targetModel,
  outputType,
  onReset,
}: ResultPanelProps) {
  const [copied, setCopied] = useState(false);
  const hasSaved = useRef(false);

  // Auto-save to IndexedDB on mount (once per result)
  useEffect(() => {
    if (hasSaved.current || !result.optimized_prompt) return;
    hasSaved.current = true;

    const title = result.optimized_prompt.slice(0, 80);
    db.history
      .add({
        title,
        optimizedPrompt: result.optimized_prompt,
        targetModel,
        outputType,
        createdAt: Date.now(),
      })
      .catch(() => {
        /* silent — history is non-critical */
      });
  }, [result.optimized_prompt, targetModel, outputType]);

  const handleCopy = async () => {
    if (!result.optimized_prompt) return;
    try {
      await navigator.clipboard.writeText(result.optimized_prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // silently fail
    }
  };

  return (
    <div className="animate-in fade-in flex h-full flex-col duration-500">
      <div className="mb-8">
        <h1 className="font-headline-panel text-headline-panel text-text-warm-white mb-2">
          The Forged Output
        </h1>
        <p className="font-body-question text-body-question text-text-muted">
          Your raw input has been refined into a high-precision prompt ready for
          execution.
        </p>
      </div>

      {/* The Reveal (Output Panel) */}
      <div className="bg-bg-surface border-border-subtle border-t-accent-gold group relative mb-8 rounded border border-t-2 p-8 shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
        <div className="mb-6 flex items-center space-x-3">
          <span className="material-symbols-outlined text-accent-gold">
            auto_awesome
          </span>
          <h2 className="font-label-mono text-label-mono text-accent-gold tracking-widest uppercase">
            ✦ YOUR OPTIMIZED PROMPT
          </h2>
        </div>

        <div className="font-body-output text-body-output text-text-warm-white wrap-break-word whitespace-pre-wrap">
          {result.optimized_prompt}
        </div>

        <div className="mt-8 flex justify-end">
          <span className="font-label-mono text-text-muted text-[10px] uppercase">
            Token: {result.optimized_prompt.length} tokens
          </span>
          <span className="text-text-muted mx-2 text-[10px]">/</span>
          <span className="font-label-mono text-text-muted text-[10px] uppercase">
            For Model: {targetModel}
          </span>
        </div>
      </div>

      {/* Improvements Section */}
      {result.improvements_made && result.improvements_made.length > 0 && (
        <section className="border-border-subtle mt-4 mb-4 border-t pt-8">
          <h3 className="font-label-mono text-accent-gold mb-8 text-sm tracking-[0.2em] uppercase">
            Why This Prompt Works?
          </h3>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {result.improvements_made.map((improvement, index) => (
              <div key={index} className="space-y-3">
                <div className="flex items-center space-x-2">
                  <span className="bg-accent-gold h-2 w-2 rounded-full"></span>
                  <h4 className="font-label-mono text-accent-gold text-sm uppercase">
                    {String(index + 1).padStart(2, "0")}. {improvement.name}
                  </h4>
                </div>
                <p className="font-body-output text-text-warm-white text-sm leading-relaxed">
                  {improvement.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="mt-auto flex flex-col gap-4 pt-8 sm:flex-row">
        <button
          onClick={handleCopy}
          className="bg-accent-gold text-bg-primary font-label-mono text-label-mono group flex h-[52px] flex-1 transform items-center justify-center space-x-2 rounded px-6 font-semibold uppercase transition-all hover:-translate-y-0.5 hover:brightness-110"
        >
          <span className="material-symbols-outlined text-lg">
            {copied ? "check" : "content_copy"}
          </span>
          <span>{copied ? "Copied!" : "Copy Prompt"}</span>
        </button>
        <button
          onClick={onReset}
          className="border-border-subtle text-text-warm-white hover:border-status-error hover:text-status-error group font-label-mono text-label-mono group flex h-[52px] flex-1 items-center justify-center space-x-2 rounded border px-6 uppercase transition-all duration-300"
        >
          <span className="material-symbols-outlined text-lg transition-transform duration-300 group-hover:rotate-180">
            refresh
          </span>
          <span>Start Over</span>
        </button>
      </div>
    </div>
  );
}
