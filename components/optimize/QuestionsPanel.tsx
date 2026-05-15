"use client";

import React, { useState, useCallback, useMemo } from "react";
import type {
  ClarifyResponse,
  ClarifyQuestion,
  SetupContext,
  OptimizeResponse,
} from "@/types/api";
import {
  PanelLoadingOverlay,
  ButtonScanBeam,
  LoadingDots,
} from "@/components/optimize/LoadingBeam";

interface QuestionsPanelProps {
  clarifyData: ClarifyResponse;
  setupContext: SetupContext;
  onComplete: (result: OptimizeResponse, remaining: number) => void;
}

const INITIAL_VISIBLE = 3;

/** Priority config: color classes + label */
const PRIORITY_CONFIG: Record<
  ClarifyQuestion["type"],
  { dot: string; text: string; label: string }
> = {
  critical: {
    dot: "bg-status-error",
    text: "text-status-error",
    label: "CRITICAL",
  },
  high: { dot: "bg-accent-gold", text: "text-accent-gold", label: "HIGH" },
  medium: { dot: "bg-text-muted", text: "text-text-muted", label: "MEDIUM" },
};

export default function QuestionsPanel({
  clarifyData,
  setupContext,
  onComplete,
}: QuestionsPanelProps) {
  const questions = clarifyData.questions ?? [];

  // --- state ---
  const [answers, setAnswers] = useState<Record<number, string[]>>({});
  const [customOpen, setCustomOpen] = useState<Record<number, boolean>>({});
  const [customText, setCustomText] = useState<Record<number, string>>({});
  const [showAll, setShowAll] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [budgetExhausted, setBudgetExhausted] = useState(false);

  // --- derived ---
  const visibleQuestions = showAll
    ? questions
    : questions.slice(0, INITIAL_VISIBLE);
  const hiddenCount = Math.max(0, questions.length - INITIAL_VISIBLE);

  /** Effective answer: combines multiple selections and custom text */
  const getEffectiveAnswer = useCallback(
    (id: number) => {
      const selected = answers[id] ?? [];
      const custom = customText[id]?.trim();

      const allAnswers = [...selected];
      if (customOpen[id] && custom) {
        allAnswers.push(custom);
      }
      return allAnswers.join("; ").trim();
    },
    [answers, customOpen, customText]
  );

  /** CTA disabled unless every critical question is answered */
  const allCriticalAnswered = useMemo(() => {
    return questions
      .filter((q) => q.type === "critical")
      .every((q) => getEffectiveAnswer(q.id) !== "");
  }, [questions, getEffectiveAnswer]);

  // --- handlers ---
  const selectSuggestion = (qId: number, suggestion: string) => {
    setAnswers((prev) => {
      const current = prev[qId] || [];
      if (current.includes(suggestion)) {
        return { ...prev, [qId]: current.filter((s) => s !== suggestion) };
      }
      return { ...prev, [qId]: [...current, suggestion] };
    });
  };

  const toggleCustom = (qId: number) => {
    setCustomOpen((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleCustomText = (qId: number, value: string) => {
    setCustomText((prev) => ({ ...prev, [qId]: value }));
  };

  const handleSubmit = async () => {
    if (!allCriticalAnswered) return;

    setLoading(true);
    setError(null);
    setBudgetExhausted(false);

    const clarifications = questions
      .map((q) => ({
        question: q.question,
        answer: getEffectiveAnswer(q.id),
      }))
      .filter((c) => c.answer !== "");

    // Compute is_multi: true if question[i] had ≥2 total answers (chips + custom)
    const is_multi = questions.map((q) => {
      const chipCount = answers[q.id]?.length ?? 0;
      const hasCustom =
        customOpen[q.id] && customText[q.id]?.trim().length > 0 ? 1 : 0;
      return chipCount + hasCustom >= 2;
    });

    try {
      const res = await fetch("/api/optimize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_input: setupContext.raw_input,
          output_type: setupContext.output_type,
          target_model: setupContext.target_model,
          clarifications,
          is_multi,
        }),
      });

      const data = await res.json();

      if (res.status === 402) {
        setBudgetExhausted(true);
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Optimization failed");
      }

      onComplete(data as OptimizeResponse, data.remaining ?? 100);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // --- render helpers ---
  const formatIndex = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <div className="bg-bg-surface border-border-subtle relative overflow-hidden border p-8 md:p-12">
      {loading && (
        <PanelLoadingOverlay
          label="OPTIMIZING"
          sublabel="Building your precision prompt…"
        />
      )}
      {/* ── Context summary bar ── */}
      <div className="bg-bg-elevated border-border-subtle mb-10 flex flex-wrap items-center gap-3 border p-4">
        <span className="border-accent-gold text-accent-gold font-label-mono text-label-mono rounded-full border px-4 py-1.5">
          {setupContext.output_type}
        </span>
        <span className="border-accent-gold text-accent-gold font-label-mono text-label-mono rounded-full border px-4 py-1.5">
          {setupContext.target_model}
        </span>
        <span className="text-text-muted font-body-output truncate text-sm italic">
          &ldquo;
          {setupContext.raw_input.length > 60
            ? `${setupContext.raw_input.slice(0, 60)}…`
            : setupContext.raw_input}
          &rdquo;
        </span>
      </div>

      {/* ── Header ── */}
      <div className="mb-10">
        <h1 className="font-label-mono text-label-mono text-text-muted mb-2 tracking-widest">
          CLARIFYING QUESTIONS
        </h1>
        <h2 className="font-headline-panel text-headline-panel text-text-warm-white">
          Refine the Intent
        </h2>
      </div>

      {/* ── Questions ── */}
      <div className="space-y-10">
        {visibleQuestions.map((q, idx) => {
          const priority = PRIORITY_CONFIG[q.type];
          const selectedAnswers = answers[q.id] || [];
          const isCustomOpen = customOpen[q.id] ?? false;
          const isCritical = q.type === "critical";

          return (
            <div key={q.id} className="flex space-x-6">
              {/* Number */}
              <div className="font-label-numeric text-label-numeric text-accent-gold pt-1">
                {formatIndex(idx)}
              </div>

              <div className="flex-1">
                {/* Question text */}
                <label
                  htmlFor={`custom-answer-${q.id}`}
                  className="font-body-question text-body-question text-text-warm-white mb-4 block"
                >
                  {isCritical && (
                    <span className="text-status-error mr-1">*</span>
                  )}
                  {q.question}
                </label>

                {/* Suggestions */}
                <div className="mb-4 flex flex-col gap-3">
                  {q.suggestions.map((suggestion) => {
                    const isSelected = selectedAnswers.includes(suggestion);

                    return (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => selectSuggestion(q.id, suggestion)}
                        className={`group relative flex w-full items-center justify-between border px-6 py-3 text-left transition-all duration-300 ${
                          isSelected
                            ? "bg-accent-gold border-accent-gold translate-x-1 text-black"
                            : "border-border-subtle bg-bg-elevated hover:border-accent-gold text-text-warm-white hover:translate-x-1"
                        }`}
                      >
                        <span className="font-body-question text-body-output pr-4 italic">
                          &ldquo;{suggestion}&rdquo;
                        </span>

                        {/* Checkbox visual indicator */}
                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
                            isSelected
                              ? "border-black bg-black"
                              : "border-text-muted group-hover:border-accent-gold bg-transparent"
                          }`}
                        >
                          {isSelected && (
                            <span className="material-symbols-outlined text-accent-gold text-[14px] font-bold">
                              check
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}

                  {/* Custom / Other toggle */}
                  <button
                    type="button"
                    onClick={() => toggleCustom(q.id)}
                    className={`font-label-mono text-label-mono w-fit border px-6 py-3 tracking-widest uppercase transition-all duration-300 hover:translate-x-1 ${
                      isCustomOpen
                        ? "border-accent-gold bg-accent-gold text-bg-primary"
                        : "border-border-subtle bg-bg-elevated text-accent-gold hover:border-accent-gold"
                    }`}
                  >
                    + Custom / Other
                  </button>
                </div>

                {/* Custom textarea */}
                <div
                  className={`grid transition-all duration-300 ease-in-out ${
                    isCustomOpen
                      ? "mb-4 grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <input
                      type="text"
                      id={`custom-answer-${q.id}`}
                      name={`custom-answer-${q.id}`}
                      className="font-body-output text-body-output border-accent-gold bg-bg-elevated text-text-warm-white placeholder:text-text-muted focus:ring-accent-gold w-full resize-none rounded-none border p-4 transition-all placeholder:italic focus:ring-1 focus:outline-none"
                      placeholder="Type your custom answer here…"
                      value={customText[q.id] ?? ""}
                      onChange={(e) => handleCustomText(q.id, e.target.value)}
                    />
                  </div>
                </div>

                {/* Priority badge */}
                <div className="mt-2 flex items-center">
                  <div
                    className={`font-label-mono flex items-center text-[10px] tracking-[0.2em] uppercase opacity-70 ${priority.text}`}
                  >
                    <span
                      className={`mr-2 h-1 w-1 rounded-full ${priority.dot}`}
                    />
                    Priority: {priority.label}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Show more toggle ── */}
      {hiddenCount > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="font-label-mono text-label-mono text-accent-gold flex items-center gap-2 tracking-widest uppercase transition-colors hover:brightness-125"
          >
            <span className="material-symbols-outlined text-[16px]">
              {showAll ? "expand_less" : "expand_more"}
            </span>
            {showAll
              ? "Hide extra questions"
              : `Show ${hiddenCount} more question${hiddenCount > 1 ? "s" : ""}`}
          </button>
        </div>
      )}

      {/* ── Budget Exhausted Banner ── */}
      {budgetExhausted && (
        <div className="border-status-error mt-6 border bg-[#1c0d0d] p-4">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-status-error mt-0.5 text-[18px]">
              token
            </span>
            <div>
              <p className="font-label-mono text-status-error text-[11px] tracking-widest uppercase">
                Budget Exhausted
              </p>
              <p className="font-body-output text-text-muted mt-1 text-sm">
                You have used all tokens for today. Your budget resets tomorrow
                at midnight UTC.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Generic Error ── */}
      {error && (
        <div className="border-error text-error font-body-output mt-6 border bg-[#1c0d0d] p-4 text-sm">
          {error}
        </div>
      )}

      {/* ── CTA ── */}
      <div className="border-border-subtle mt-12 border-t pt-8">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading || !allCriticalAnswered}
          className="bg-accent-gold text-bg-primary font-label-mono text-label-mono relative flex h-[52px] w-full items-center justify-center gap-2 overflow-hidden rounded-none font-semibold tracking-widest uppercase transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:brightness-100"
        >
          {loading && <ButtonScanBeam />}
          {loading ? (
            <>
              <span className="relative z-10 tracking-[0.25em]">
                OPTIMIZING
              </span>
              <LoadingDots className="relative z-10" />
            </>
          ) : (
            <>
              <span>BUILD MY PROMPT</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </>
          )}
        </button>

        {!allCriticalAnswered && !loading && (
          <p className="font-label-mono text-status-error mt-3 text-center text-[10px] tracking-widest uppercase opacity-70">
            Answer all required (*) questions to continue
          </p>
        )}
      </div>
    </div>
  );
}
