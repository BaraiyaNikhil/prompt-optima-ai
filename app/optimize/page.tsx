"use client";

import React, { useState, useCallback } from "react";
import type {
  ClarifyResponse,
  SetupContext,
  OptimizeResponse,
} from "@/types/api";
import SetupPanel from "@/components/optimize/SetupPanel";
import QuestionsPanel from "@/components/optimize/QuestionsPanel";
import ResultPanel from "@/components/optimize/ResultPanel";
import Header from "@/components/layout/Header";

export default function OptimizePage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [clarifyData, setClarifyData] = useState<ClarifyResponse | null>(null);
  const [setupContext, setSetupContext] = useState<SetupContext | null>(null);
  const [optimizeResult, setOptimizeResult] = useState<OptimizeResponse | null>(
    null
  );

  // Incrementing this forces useBudget to re-fetch after API calls
  const [budgetTick, setBudgetTick] = useState(0);

  // Incrementing this key forces SetupPanel and QuestionsPanel to fully unmount/remount on reset
  const [resetKey, setResetKey] = useState(0);

  const handleSetupComplete = useCallback(
    (data: ClarifyResponse, context: SetupContext) => {
      setClarifyData(data);
      setSetupContext(context);
      setCurrentStep(2);
      setBudgetTick((t) => t + 1);
    },
    []
  );

  const handleOptimizeComplete = useCallback((result: OptimizeResponse) => {
    setOptimizeResult(result);
    setCurrentStep(3);
    setBudgetTick((t) => t + 1);
    window.scrollTo(0, 0);
  }, []);

  const handleReset = useCallback(() => {
    setCurrentStep(1);
    setClarifyData(null);
    setSetupContext(null);
    setOptimizeResult(null);
    setResetKey((k) => k + 1);
    setBudgetTick((t) => t + 1);
  }, []);

  const hasSession = currentStep > 1 || clarifyData !== null;

  // Step navigation — only navigate to steps the user has reached
  const goToStep = (step: number) => {
    if (step === 1) setCurrentStep(1);
    if (step === 2 && clarifyData) setCurrentStep(2);
    if (step === 3 && optimizeResult) setCurrentStep(3);
  };

  return (
    <>
      <Header
        onReset={handleReset}
        budgetRefreshTrigger={budgetTick}
        hasSession={hasSession}
      />

      {/* Main content — offset by header (h-14 = 56px) */}
      <div className="max-w-max-width flex w-full flex-col gap-8 px-6 pt-[calc(56px+2rem)] pb-16">
        {/* ── Step Indicator ── */}
        <nav aria-label="Progress steps" className="flex w-full items-center">
          {/* Step 1 */}
          <StepButton
            index={1}
            label="SETUP"
            currentStep={currentStep}
            reachable={true}
            onClick={() => goToStep(1)}
          />

          <div className="bg-border-subtle mx-4 h-px flex-1" />

          {/* Step 2 */}
          <StepButton
            index={2}
            label="QUESTIONS"
            currentStep={currentStep}
            reachable={clarifyData !== null}
            onClick={() => goToStep(2)}
          />

          <div className="bg-border-subtle mx-4 h-px flex-1" />

          {/* Step 3 */}
          <StepButton
            index={3}
            label="RESULT"
            currentStep={currentStep}
            reachable={optimizeResult !== null}
            onClick={() => goToStep(3)}
          />
        </nav>

        {/* ── Panels (CSS-hidden to preserve state) ── */}
        <div className={currentStep === 1 ? "block" : "hidden"}>
          <SetupPanel key={resetKey} onComplete={handleSetupComplete} />
        </div>

        <div
          className={
            currentStep === 2 && clarifyData && setupContext
              ? "block"
              : "hidden"
          }
        >
          {clarifyData && setupContext && (
            <QuestionsPanel
              key={resetKey}
              clarifyData={clarifyData}
              setupContext={setupContext}
              onComplete={handleOptimizeComplete}
            />
          )}
        </div>

        {currentStep === 3 && optimizeResult && setupContext && (
          <ResultPanel
            result={optimizeResult}
            targetModel={setupContext.target_model}
            outputType={setupContext.output_type}
            onReset={handleReset}
          />
        )}
      </div>
    </>
  );
}

/* ─── Step Button Sub-component ─────────────────────────────────────────── */

interface StepButtonProps {
  index: number;
  label: string;
  currentStep: number;
  reachable: boolean;
  onClick: () => void;
}

function StepButton({
  index,
  label,
  currentStep,
  reachable,
  onClick,
}: StepButtonProps) {
  const isActive = currentStep === index;
  const isDone = currentStep > index;
  const isClickable = reachable && !isActive;

  return (
    <button
      type="button"
      onClick={isClickable ? onClick : undefined}
      disabled={!reachable}
      className={`font-label-mono text-label-mono flex items-center transition-all duration-200 ${
        isClickable
          ? "cursor-pointer hover:opacity-80"
          : reachable
            ? "cursor-default"
            : "cursor-not-allowed opacity-30"
      } ${isActive || isDone ? "text-accent-gold" : "text-text-muted opacity-50"}`}
      aria-current={isActive ? "step" : undefined}
    >
      <span
        className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full transition-all duration-300 ${
          isDone
            ? "border-accent-gold border"
            : isActive
              ? "bg-accent-gold text-bg-primary"
              : "border-border-subtle border"
        }`}
      >
        {isDone ? (
          <span className="material-symbols-outlined text-accent-gold text-[14px]">
            check
          </span>
        ) : (
          index
        )}
      </span>
      <span>{label}</span>
    </button>
  );
}
