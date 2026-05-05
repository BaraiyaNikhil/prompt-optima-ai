'use client';

import React, { useState } from 'react';
import type { ClarifyResponse } from '@/types/api';
import SetupPanel from '@/components/ui/SetupPanel';

export default function OptimizePage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [clarifyData, setClarifyData] = useState<ClarifyResponse | null>(null);

  const handleSetupComplete = (data: ClarifyResponse) => {
    setClarifyData(data);
    setCurrentStep(2);
  };

  return (
    <div className="max-w-max-width gap-stack-lg flex w-full flex-col px-6">
      {/* Step Indicator */}
      <div className="flex w-full items-center">
        <div
          className={`font-label-mono text-label-mono flex items-center ${currentStep >= 1 ? 'text-accent-gold' : 'text-text-muted opacity-50'}`}
        >
          <span
            className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full ${currentStep >= 1 ? 'bg-accent-gold text-bg-primary' : 'border-border-subtle border'}`}
          >
            1
          </span>
          <span>SETUP</span>
        </div>
        <div className="bg-border-subtle mx-4 h-px flex-1"></div>
        <div
          className={`font-label-mono text-label-mono flex items-center ${currentStep >= 2 ? 'text-accent-gold' : 'text-text-muted opacity-50'}`}
        >
          <span
            className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full ${currentStep >= 2 ? 'bg-accent-gold text-bg-primary' : 'border-border-subtle border'}`}
          >
            2
          </span>
          <span>QUESTIONS</span>
        </div>
        <div className="bg-border-subtle mx-4 h-px flex-1"></div>
        <div
          className={`font-label-mono text-label-mono flex items-center ${currentStep >= 3 ? 'text-accent-gold' : 'text-text-muted opacity-50'}`}
        >
          <span
            className={`mr-2 flex h-6 w-6 items-center justify-center rounded-full ${currentStep >= 3 ? 'bg-accent-gold text-bg-primary' : 'border-border-subtle border'}`}
          >
            3
          </span>
          <span>RESULT</span>
        </div>
      </div>

      {currentStep === 1 && <SetupPanel onComplete={handleSetupComplete} />}

      {currentStep === 2 && (
        <div className="bg-bg-surface border-border-subtle border p-8 md:p-12">
          {/* Placeholder for Next Step */}
          <h2 className="font-headline-panel text-text-warm-white">
            Questions Step Placeholder
          </h2>
          <pre className="text-text-muted mt-4 overflow-auto font-mono text-xs">
            {JSON.stringify(clarifyData, null, 2)}
          </pre>
          <button
            onClick={() => setCurrentStep(3)}
            className="bg-accent-gold text-bg-primary font-label-mono mt-6 px-6 py-2"
          >
            SKIP TO RESULT
          </button>
        </div>
      )}

      {currentStep === 3 && (
        <div className="bg-bg-surface border-border-subtle border p-8 md:p-12">
          {/* Placeholder for Next Step */}
          <h2 className="font-headline-panel text-text-warm-white">
            Result Step Placeholder
          </h2>
          <button
            onClick={() => setCurrentStep(1)}
            className="bg-accent-gold text-bg-primary font-label-mono mt-6 px-6 py-2"
          >
            START OVER
          </button>
        </div>
      )}
    </div>
  );
}
