import React, { useState, useEffect, useRef } from "react";
import type { OptimizeResponse } from "@/types/api";
import { db } from "@/lib/db";
import CopyActionModal from "@/components/ui/CopyActionModal";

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
  const [editablePrompt, setEditablePrompt] = useState(result.optimized_prompt);
  const [isEditing, setIsEditing] = useState(false);
  const [dbRecordId, setDbRecordId] = useState<number | null>(null);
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
      .then((id) => {
        // Dexie returns the primary key of the new object
        setDbRecordId(id as number);
      })
      .catch(() => {
        /* silent — history is non-critical */
      });
  }, [result.optimized_prompt, targetModel, outputType]);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.style.height = "0px";
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${scrollHeight}px`;
    }
  }, [isEditing, editablePrompt]);

  const handleSaveEdit = () => {
    setIsEditing(false);
    if (dbRecordId) {
      const title = editablePrompt.slice(0, 80);
      db.history
        .update(dbRecordId, {
          title,
          optimizedPrompt: editablePrompt,
        })
        .catch(() => {
          // silently fail
        });
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Optimized Prompt",
          text: editablePrompt,
        });
      } else {
        await navigator.clipboard.writeText(editablePrompt);
      }
    } catch {
      // User cancelled share or other error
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
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center space-x-3">
            <span className="material-symbols-outlined text-accent-gold">
              auto_awesome
            </span>
            <h2 className="font-label-mono text-label-mono text-accent-gold tracking-widest uppercase">
              ✦ YOUR OPTIMIZED PROMPT
            </h2>
          </div>

          {/* Action Bar */}
          <div className="flex items-center gap-3">
            <CopyActionModal prompt={editablePrompt} placement="bottom-end">
              <button
                className="text-text-muted hover:text-accent-gold flex items-center gap-1.5 transition-colors"
                title="Copy / Export"
              >
                <span className="material-symbols-outlined text-[16px]">
                  content_copy
                </span>
                <span className="font-label-mono text-[11px] font-semibold tracking-wider uppercase">
                  Copy
                </span>
              </button>
            </CopyActionModal>
            <span className="text-border-subtle">|</span>
            <button
              onClick={() => {
                if (isEditing) {
                  handleSaveEdit();
                } else {
                  setIsEditing(true);
                }
              }}
              className={`${
                isEditing ? "text-accent-gold" : "text-text-muted"
              } hover:text-accent-gold flex items-center gap-1.5 transition-colors`}
              title={isEditing ? "Save Edits" : "Edit Prompt"}
            >
              <span className="material-symbols-outlined text-[16px]">
                {isEditing ? "save" : "edit"}
              </span>
              <span className="font-label-mono text-[11px] font-semibold tracking-wider uppercase">
                {isEditing ? "Save" : "Edit"}
              </span>
            </button>
            <span className="text-border-subtle">|</span>
            <button
              onClick={handleShare}
              className="text-text-muted hover:text-accent-gold flex items-center gap-1.5 transition-colors"
              title="Share"
            >
              <span className="material-symbols-outlined text-[16px]">
                share
              </span>
              <span className="font-label-mono text-[11px] font-semibold tracking-wider uppercase">
                Share
              </span>
            </button>
          </div>
        </div>

        {isEditing ? (
          <textarea
            ref={textareaRef}
            value={editablePrompt}
            onChange={(e) => setEditablePrompt(e.target.value)}
            className="font-body-output text-body-output text-text-warm-white border-border-subtle focus:border-accent-gold focus:ring-accent-gold/20 min-h-[100px] w-full resize-none overflow-hidden rounded border bg-black/20 p-4 focus:ring-1 focus:outline-none"
            autoFocus
          />
        ) : (
          <div className="font-body-output text-body-output text-text-warm-white wrap-break-word whitespace-pre-wrap">
            {editablePrompt}
          </div>
        )}

        <div className="mt-8 flex justify-end">
          <span className="font-label-mono text-text-muted text-[10px] uppercase">
            Characters: {editablePrompt?.length}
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
        <CopyActionModal
          prompt={editablePrompt}
          placement="top"
          className="flex-1"
        >
          <button className="bg-accent-gold text-bg-primary font-label-mono text-label-mono group flex h-[52px] w-full transform items-center justify-center space-x-2 rounded px-6 font-semibold uppercase transition-all hover:-translate-y-0.5 hover:brightness-110">
            <span className="material-symbols-outlined text-lg">ios_share</span>
            <span>Export Prompt</span>
          </button>
        </CopyActionModal>
        <button
          onClick={onReset}
          className="border-border-subtle text-text-warm-white hover:border-status-error hover:text-status-error group font-label-mono text-label-mono flex h-[52px] flex-1 items-center justify-center space-x-2 rounded border px-6 uppercase transition-all duration-300"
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
