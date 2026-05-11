"use client";

import React, { useState } from "react";
import type {
  ClarifyResponse,
  SetupContext,
  OptimizeResponse,
} from "@/types/api";
import SetupPanel from "@/components/ui/SetupPanel";
import QuestionsPanel from "@/components/ui/QuestionsPanel";

export default function OptimizePage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [clarifyData, setClarifyData] = useState<ClarifyResponse | null>(null);
  const [setupContext, setSetupContext] = useState<SetupContext | null>(null);
  const [optimizeResult, setOptimizeResult] = useState<OptimizeResponse | null>(
    null
  );

  const handleSetupComplete = (
    data: ClarifyResponse,
    context: SetupContext
  ) => {
    setClarifyData(data);
    setSetupContext(context);
    setCurrentStep(2);
  };

  const handleOptimizeComplete = (result: OptimizeResponse) => {
    setOptimizeResult(result);
    setCurrentStep(3);
  };

  return (
    <div className="max-w-max-width gap-stack-lg flex w-full flex-col px-6">
      {/* Step Indicator */}
      <div className="flex w-full items-center">
        <div
          className={`font-label-mono text-label-mono flex items-center ${currentStep >= 1 ? "text-accent-gold" : "text-text-muted opacity-50"}`}
        >
          <span
            className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full ${
              currentStep > 1
                ? "border-accent-gold border"
                : currentStep === 1
                  ? "bg-accent-gold text-bg-primary"
                  : "border-border-subtle border"
            }`}
          >
            {currentStep > 1 ? (
              <span className="material-symbols-outlined text-accent-gold text-[14px]">
                check
              </span>
            ) : (
              "1"
            )}
          </span>
          <span>SETUP</span>
        </div>
        <div className="bg-border-subtle mx-4 h-px flex-1"></div>
        <div
          className={`font-label-mono text-label-mono flex items-center ${currentStep >= 2 ? "text-accent-gold" : "text-text-muted opacity-50"}`}
        >
          <span
            className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full ${
              currentStep > 2
                ? "border-accent-gold border"
                : currentStep === 2
                  ? "bg-accent-gold text-bg-primary"
                  : "border-border-subtle border"
            }`}
          >
            {currentStep > 2 ? (
              <span className="material-symbols-outlined text-accent-gold text-[14px]">
                check
              </span>
            ) : (
              "2"
            )}
          </span>
          <span>QUESTIONS</span>
        </div>
        <div className="bg-border-subtle mx-4 h-px flex-1"></div>
        <div
          className={`font-label-mono text-label-mono flex items-center ${currentStep >= 3 ? "text-accent-gold" : "text-text-muted opacity-50"}`}
        >
          <span
            className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full ${currentStep >= 3 ? "bg-accent-gold text-bg-primary" : "border-border-subtle border"}`}
          >
            3
          </span>
          <span>RESULT</span>
        </div>
      </div>

      {currentStep === 1 && <SetupPanel onComplete={handleSetupComplete} />}

      {currentStep === 2 && clarifyData && setupContext && (
        <QuestionsPanel
          clarifyData={clarifyData}
          setupContext={setupContext}
          onComplete={handleOptimizeComplete}
        />
      )}

      {currentStep === 3 && (
        <div className="bg-bg-surface border-border-subtle border p-8 md:p-12">
          <h2 className="font-headline-panel text-text-warm-white">
            Optimized Result
          </h2>
          <pre className="text-text-muted mt-4 overflow-auto font-mono text-xs whitespace-pre-wrap">
            {JSON.stringify(optimizeResult, null, 2)}
          </pre>
          <button
            onClick={() => {
              setCurrentStep(1);
              setClarifyData(null);
              setSetupContext(null);
              setOptimizeResult(null);
            }}
            className="bg-accent-gold text-bg-primary font-label-mono mt-6 px-6 py-2"
          >
            START OVER
          </button>
        </div>
      )}
    </div>
  );
}
