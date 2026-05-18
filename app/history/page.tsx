"use client";

import React, { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import type { HistoryRecord } from "@/types/db";
import HistoryList from "@/components/history/HistoryList";
import HistoryDetail from "@/components/history/HistoryDetail";

export default function HistoryPage() {
  // null  = user hasn't explicitly selected anything yet
  const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(
    null
  );

  // Always keep the latest record available so we can auto-select it
  const latestRecord = useLiveQuery(
    () => db.history.orderBy("createdAt").last(),
    []
  );

  // The record we actually show in the detail pane:
  // prefer explicit selection, fall back to the latest one
  const effectiveRecord = selectedRecord ?? latestRecord ?? null;

  const handleSelect = (record: HistoryRecord) => {
    setSelectedRecord(record);
  };

  const handleBack = () => {
    setSelectedRecord(null);
  };

  const handleDeleted = (id: number) => {
    if (selectedRecord?.id === id) {
      setSelectedRecord(null);
    }
  };

  return (
    <div className="flex w-full flex-col pt-5">
      {/* ── Page Header ── */}
      <div className="border-border-subtle mx-auto w-full max-w-[860px] border-b px-6 pt-10 pb-6 md:pt-12">
        <div className="flex items-end justify-between">
          <div>
            <h1 className="font-display-hero text-display-hero text-accent-gold leading-none italic">
              PROMPT ARCHIVE
            </h1>
            <p className="font-label-mono text-label-mono text-text-muted mt-2 tracking-[0.15em]">
              SECURE REPOSITORY OF FORGED LOGIC
            </p>
          </div>
        </div>
      </div>

      {/* ── Master / Detail container ── */}
      <div className="mx-auto w-full max-w-[860px] px-6 py-8">
        {/* ─── Mobile layout: list first, detail only after explicit tap ─── */}
        <div className="md:hidden">
          <AnimatePresence mode="wait" initial={false}>
            {selectedRecord ? (
              <div
                key="detail-mobile"
                className="border-border-subtle bg-bg-surface min-h-[60vh] border"
              >
                <HistoryDetail
                  record={selectedRecord}
                  onBack={handleBack}
                  isMobile
                />
              </div>
            ) : (
              <div
                key="list-mobile"
                className="border-border-subtle bg-bg-primary min-h-[60vh] border"
              >
                <HistoryList
                  selectedId={null}
                  onSelect={handleSelect}
                  onDeleted={handleDeleted}
                />
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── Desktop layout ─── */}
        <div className="border-border-subtle bg-bg-surface hidden min-h-[600px] overflow-hidden border md:flex">
          {/* Left: always-visible list */}
          <div className="border-border-subtle bg-bg-primary flex h-full w-[280px] shrink-0 flex-col border-r">
            <HistoryList
              selectedId={effectiveRecord?.id ?? null}
              onSelect={handleSelect}
              onDeleted={handleDeleted}
            />
          </div>

          {/* Right: detail pane */}
          <div className="relative flex-1 overflow-hidden">
            <AnimatePresence mode="wait" initial={false}>
              {effectiveRecord ? (
                <div
                  key={`detail-${effectiveRecord.id}`}
                  className="absolute inset-0"
                >
                  <HistoryDetail record={effectiveRecord} isMobile={false} />
                </div>
              ) : (
                <EmptyDetailPlaceholder key="empty-detail" />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Shown only when the vault is completely empty ─── */
function EmptyDetailPlaceholder() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 p-12 text-center">
      <div className="border-border-subtle relative flex h-20 w-20 items-center justify-center border">
        <span
          className="material-symbols-outlined text-text-muted opacity-30"
          style={{ fontSize: 40 }}
        >
          inventory_2
        </span>
        <span className="border-accent-gold absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2" />
        <span className="border-accent-gold absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2" />
      </div>
      <p className="font-label-mono text-text-muted text-[11px] leading-relaxed tracking-[0.2em] uppercase">
        Vault is empty.
        <br />
        Forge your first prompt.
      </p>
    </div>
  );
}
