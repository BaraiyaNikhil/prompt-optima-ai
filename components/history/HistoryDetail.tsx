"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { HistoryRecord } from "@/types/db";
import { formatDate, formatId } from "@/utils/commonfunctions";
import CopyActionModal from "@/components/ui/CopyActionModal";

interface HistoryDetailProps {
  record: HistoryRecord;
  /** Mobile only: called when user taps Back */
  onBack?: () => void;
  isMobile?: boolean;
}

export default function HistoryDetail({
  record,
  onBack,
  isMobile = false,
}: HistoryDetailProps) {
  return (
    <>
      <motion.div
        key={record.id}
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 32 }}
        className="bg-bg-surface flex h-full flex-col"
      >
        {/* Detail Header */}
        <div className="border-border-subtle flex flex-col items-start justify-between gap-4 border-b p-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-col gap-0.5">
            {/* Mobile back button */}
            {isMobile && onBack && (
              <button
                onClick={onBack}
                className="font-label-mono text-text-muted hover:text-accent-gold mb-2 flex items-center gap-1.5 text-sm tracking-widest uppercase transition-colors duration-150"
              >
                <span className="material-symbols-outlined">arrow_back</span>
                Back to Archive
              </button>
            )}
            <span className="font-label-mono text-label-mono text-accent-gold text-lg uppercase">
              Record Detail
            </span>
            <h2 className="font-headline-panel text-on-surface text-lg leading-tight">
              Prompt - {formatId(record.id!)}
            </h2>
            <span className="font-label-mono text-text-muted text-[10px] tracking-wider uppercase">
              {formatDate(record.createdAt)}
            </span>
          </div>

          {/* Actions */}
          <div className="flex w-full shrink-0 gap-3 sm:w-auto">
            <CopyActionModal
              prompt={record.optimizedPrompt}
              placement="bottom-end"
              className="flex-1 sm:flex-none"
            >
              <button className="bg-accent-gold text-bg-primary font-label-mono flex w-full items-center justify-center gap-2 px-4 py-2.5 text-[11px] font-bold uppercase transition-all hover:brightness-110">
                <span className="material-symbols-outlined text-sm">
                  open_in_new
                </span>
                Export Prompt
              </button>
            </CopyActionModal>
          </div>
        </div>

        {/* Detail Body */}
        <div
          className="relative flex-1 overflow-y-auto p-6 md:p-8"
          style={{ scrollbarWidth: "thin", scrollbarColor: "#2a2a2a #141414" }}
        >
          {/* Accent top bar */}
          <div className="bg-accent-gold absolute top-0 left-0 h-[2px] w-full" />

          {/* Optimized prompt */}
          <div className="mb-10 pt-2">
            <span className="font-label-mono text-text-muted mb-4 block text-[10px] tracking-[0.2em] uppercase">
              Optimized Output Sequence
            </span>
            <div
              className="font-body-output text-body-output text-on-surface-variant border-border-subtle border-l py-2 pl-6 leading-relaxed italic"
              style={{ whiteSpace: "pre-wrap" }}
            >
              {record.optimizedPrompt}
            </div>
          </div>

          {/* Metadata footer */}
          <div className="border-border-subtle mt-auto grid grid-cols-2 gap-8 border-t pt-8">
            <div>
              <span className="font-label-mono text-text-muted mb-2 block text-[10px] uppercase">
                Target Model
              </span>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-accent-gold text-lg">
                  memory
                </span>
                <span className="font-label-mono text-label-mono text-on-surface truncate uppercase">
                  {record.targetModel}
                </span>
              </div>
            </div>
            <div>
              <span className="font-label-mono text-text-muted mb-2 block text-[10px] uppercase">
                Output Type
              </span>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-accent-gold text-lg">
                  terminal
                </span>
                <span className="font-label-mono text-label-mono text-on-surface truncate uppercase">
                  {record.outputType}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </>
  );
}
