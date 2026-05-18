"use client";

import React, { useState } from "react";
import type { ClarifyResponse, SetupContext } from "@/types/api";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
  PanelLoadingOverlay,
  ButtonScanBeam,
  LoadingDots,
} from "@/components/optimize/LoadingBeam";

const Models = [
  "GPT-5.4",
  "GPT-4.0",
  "CLAUDE 4.5 SONNET",
  "CLAUDE 4.5 OPUS",
  "CLAUDE 4.5 HAIKU",
  "GEMINI 3 PRO",
  "GEMINI 3 FLASH",
  "DEEPSEEK-V4",
  "LLAMA 4",
  "LLAMA 3",
  "GROK 4",
];

const OutputType = [
  "WRITING",
  "CODING",
  "IMAGE",
  "VIDEO",
  "RESEARCH",
  "AUDIO",
  "DATA ANALYSIS",
  "BRAINSTORMING",
];

interface SetupPanelProps {
  onComplete: (data: ClarifyResponse, context: SetupContext) => void;
}

export default function SetupPanel({ onComplete }: SetupPanelProps) {
  const [outputType, setOutputType] = useState("WRITING");
  const [targetModel, setTargetModel] = useState("GPT-4.0");
  const [rawInput, setRawInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();

  const handleAnalyze = async () => {
    if (!rawInput.trim()) {
      setError("Please enter a raw prompt first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/clarify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_input: rawInput,
          output_type: outputType,
          target_model: targetModel,
        }),
      });

      const data = await res.json();

      if (res.status === 402) {
        setError(
          "Budget exhausted. You have used all tokens for today. Your budget resets tomorrow at midnight UTC."
        );
        return;
      }

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      if (
        !data ||
        data.raw_response ||
        (data.questions === undefined && data.need_more_info === undefined)
      ) {
        setError(
          "The AI provided an invalid or empty response. Please try again."
        );
        return;
      }

      onComplete(data, {
        raw_input: rawInput,
        output_type: outputType,
        target_model: targetModel,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-surface border-border-subtle gap-stack-md relative flex flex-col border p-8 md:p-12">
      {loading && (
        <PanelLoadingOverlay
          label="ANALYZING"
          sublabel="Dissecting your prompt with AI…"
        />
      )}
      <h1 className="font-headline-panel text-headline-panel text-text-warm-white">
        Initialize Parameters
      </h1>

      {/* Output Type */}
      <div className="gap-stack-sm flex flex-col">
        <label
          htmlFor={`output_type_${isMobile ? "mobile" : "desktop"}`}
          className="font-label-mono text-label-mono text-text-muted hidden md:block"
        >
          OUTPUT TYPE
        </label>
        {/* Mobile: Full Dropdown */}
        <div className="relative md:hidden">
          <select
            id="output_type_mobile"
            name="output_type"
            value={outputType}
            onChange={(e) => setOutputType(e.target.value)}
            className="font-label-mono text-label-mono border-accent-gold bg-bg-elevated text-accent-gold w-full cursor-pointer appearance-none rounded-full border px-5 py-2.5 pr-10 transition-all focus:outline-none"
          >
            {OutputType.map((type) => (
              <option
                key={type}
                value={type}
                className="bg-bg-surface text-text-warm-white"
              >
                {type}
              </option>
            ))}
          </select>
          <div className="text-accent-gold pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
            <span className="material-symbols-outlined text-[16px]">
              expand_more
            </span>
          </div>
        </div>
        {/* Desktop: Buttons + More Dropdown */}
        <div className="hidden flex-wrap gap-3 md:flex">
          {OutputType.slice(0, 5).map((type) => (
            <button
              key={type}
              onClick={() => setOutputType(type)}
              className={`font-label-mono text-label-mono rounded-full border px-5 py-2.5 transition-all ${
                outputType === type
                  ? "border-accent-gold bg-bg-elevated text-accent-gold"
                  : "border-border-subtle text-text-warm-white hover:border-text-muted bg-transparent"
              }`}
            >
              {type}
            </button>
          ))}
          {OutputType.length > 5 && (
            <div className="relative">
              <select
                id="output_type_desktop"
                name="output_type"
                value={
                  OutputType.slice(5).includes(outputType) ? outputType : ""
                }
                onChange={(e) => {
                  if (e.target.value) setOutputType(e.target.value);
                }}
                className={`font-label-mono text-label-mono cursor-pointer appearance-none rounded-full border px-5 py-2.5 pr-10 transition-all focus:outline-none ${
                  OutputType.slice(5).includes(outputType)
                    ? "border-accent-gold bg-bg-elevated text-accent-gold"
                    : "border-border-subtle text-text-warm-white hover:border-text-muted bg-transparent"
                }`}
              >
                <option
                  value=""
                  disabled
                  className="bg-bg-surface text-text-muted"
                >
                  More...
                </option>
                {OutputType.slice(5).map((type) => (
                  <option
                    key={type}
                    value={type}
                    className="bg-bg-surface text-text-warm-white"
                  >
                    {type}
                  </option>
                ))}
              </select>
              <div className="text-text-warm-white pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
                <span className="material-symbols-outlined text-[16px]">
                  expand_more
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Target Model */}
      <div className="gap-stack-sm mt-4 flex flex-col">
        <label
          htmlFor={`target_model_${isMobile ? "mobile" : "desktop"}`}
          className="font-label-mono text-label-mono text-text-muted hidden md:block"
        >
          TARGET MODEL
        </label>
        {/* Mobile: Full Dropdown */}
        <div className="relative md:hidden">
          <select
            id="target_model_mobile"
            name="target_model"
            value={targetModel}
            onChange={(e) => setTargetModel(e.target.value)}
            className="font-label-mono text-label-mono border-accent-gold bg-bg-elevated text-accent-gold w-full cursor-pointer appearance-none rounded-full border px-5 py-2.5 pr-10 transition-all focus:outline-none"
          >
            {Models.map((model) => (
              <option
                key={model}
                value={model}
                className="bg-bg-surface text-text-warm-white"
              >
                {model}
              </option>
            ))}
          </select>
          <div className="text-accent-gold pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
            <span className="material-symbols-outlined text-[16px]">
              expand_more
            </span>
          </div>
        </div>
        {/* Desktop: Buttons + More Dropdown */}
        <div className="hidden flex-wrap gap-3 md:flex">
          {Models.slice(0, 5).map((model) => (
            <button
              key={model}
              onClick={() => setTargetModel(model)}
              className={`font-label-mono text-label-mono rounded-full border px-5 py-2.5 transition-all ${
                targetModel === model
                  ? "border-accent-gold bg-bg-elevated text-accent-gold"
                  : "border-border-subtle text-text-warm-white hover:border-text-muted bg-transparent"
              }`}
            >
              {model}
            </button>
          ))}
          {Models.length > 5 && (
            <div className="relative">
              <select
                id="target_model_desktop"
                name="target_model"
                value={Models.slice(5).includes(targetModel) ? targetModel : ""}
                onChange={(e) => {
                  if (e.target.value) setTargetModel(e.target.value);
                }}
                className={`font-label-mono text-label-mono cursor-pointer appearance-none rounded-full border px-2 py-2.5 pr-10 transition-all focus:outline-none ${
                  Models.slice(5).includes(targetModel)
                    ? "border-accent-gold bg-bg-elevated text-accent-gold"
                    : "border-border-subtle text-text-warm-white hover:border-text-muted bg-transparent"
                }`}
              >
                <option
                  value=""
                  disabled
                  className="bg-bg-surface text-text-muted"
                >
                  More...
                </option>
                {Models.slice(5).map((model) => (
                  <option
                    key={model}
                    value={model}
                    className="bg-bg-surface text-text-warm-white"
                  >
                    {model}
                  </option>
                ))}
              </select>
              <div className="text-text-warm-white pointer-events-none absolute inset-y-0 right-0 flex items-center px-4">
                <span className="material-symbols-outlined text-[16px]">
                  expand_more
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Raw Prompt Input */}
      <div className="gap-stack-sm mt-6 flex flex-col">
        <label
          htmlFor="raw_input"
          className="font-label-mono text-label-mono text-text-muted flex w-full justify-between"
        >
          <span>RAW INPUT</span>
          <span>{rawInput.length} / 5000</span>
        </label>
        <div className="group relative">
          <textarea
            name="raw_input"
            id="raw_input"
            className="bg-bg-elevated border-border-subtle text-text-warm-white font-body-question text-body-question focus:border-accent-gold focus:ring-accent-gold focus:ring-opacity-20 placeholder-text-muted h-48 w-full resize-none rounded-none border p-5 italic transition-all focus:ring-1 focus:outline-none"
            placeholder="Describe what you want to build or generate..."
            maxLength={5000}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
          ></textarea>
          <div className="absolute right-4 bottom-4 flex items-center justify-center opacity-50 transition-opacity group-focus-within:opacity-100">
            <span
              className="material-symbols-outlined text-accent-gold text-sm"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              edit_square
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="border-error text-error font-body-output mt-4 border bg-[#1c0d0d] p-4 text-sm">
          {error}
        </div>
      )}

      {/* CTA */}
      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="bg-accent-gold text-bg-primary font-label-mono text-label-mono relative mt-6 flex h-[52px] w-full items-center justify-center gap-2 overflow-hidden rounded-none font-semibold tracking-widest uppercase transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:brightness-100"
      >
        {loading && <ButtonScanBeam />}
        {loading ? (
          <>
            <span className="relative z-10 tracking-[0.25em]">ANALYZING</span>
            <LoadingDots className="relative z-10" />
          </>
        ) : (
          <>
            <span>ANALYZE MY IDEA</span>
            <span className="material-symbols-outlined text-[18px]">
              arrow_forward
            </span>
          </>
        )}
      </button>
    </div>
  );
}
