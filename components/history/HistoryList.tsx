"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import type { HistoryRecord } from "@/types/db";
import { formatDate, formatId } from "@/utils/commonfunctions";
import ListHeader from "./ListHeader";
import SkeletonItem from "./SkeletonItem";

const PAGE_SIZE = 10;

interface HistoryListProps {
  selectedId: number | null;
  onSelect: (record: HistoryRecord) => void;
  onDeleted?: (id: number) => void;
}

export default function HistoryList({
  selectedId,
  onSelect,
  onDeleted,
}: HistoryListProps) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Paginated reactive query — reruns automatically when limit or table changes
  const records = useLiveQuery(
    () => db.history.orderBy("createdAt").reverse().limit(limit).toArray(),
    [limit]
  );

  // Total count to know whether more items exist beyond our current limit
  const totalCount = useLiveQuery(() => db.history.count(), []);

  const hasMore =
    records !== undefined &&
    totalCount !== undefined &&
    records.length < totalCount;

  // Load next page
  const loadMore = useCallback(() => {
    setLimit((prev) => prev + PAGE_SIZE);
  }, []);

  // IntersectionObserver on the sentinel element at the bottom of the list
  useEffect(() => {
    if (!sentinelRef.current || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setDeletingId(id);
    await db.history.delete(id);
    setDeletingId(null);
    if (onDeleted) {
      onDeleted(id);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (records === undefined) {
    return (
      <div className="flex h-full flex-col">
        <ListHeader />
        <div className="flex flex-1 flex-col">
          {[0, 1, 2].map((i) => (
            <SkeletonItem key={i} opacity={1 - i * 0.25} />
          ))}
        </div>
      </div>
    );
  }

  // ── Empty state ────────────────────────────────────────────────────────────
  if (records.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <ListHeader count={0} />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
          <span
            className="material-symbols-outlined text-text-muted opacity-20"
            style={{ fontSize: 48 }}
          >
            inventory_2
          </span>
          <p className="font-label-mono text-text-muted text-[10px] leading-relaxed tracking-[0.15em] uppercase">
            Vault is empty.
            <br />
            Forge your first prompt.
          </p>
        </div>
      </div>
    );
  }

  // ── Populated list ─────────────────────────────────────────────────────────
  return (
    <div className="flex h-full flex-col">
      <ListHeader count={totalCount} />

      <div
        className="flex-1 overflow-y-auto"
        style={{ scrollbarWidth: "thin", scrollbarColor: "#2a2a2a #0d0d0d" }}
      >
        <AnimatePresence initial={false}>
          {records.map((record, idx) => {
            const isActive = record.id === selectedId;
            const isDeleting = record.id === deletingId;

            return (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{
                  duration: 0.18,
                  // Only stagger the first page; subsequent loads appear instantly
                  delay: idx < PAGE_SIZE ? Math.min(idx * 0.04, 0.3) : 0,
                }}
                onClick={() => !isDeleting && onSelect(record)}
                className={[
                  "border-border-subtle group relative cursor-pointer border-b border-l-2 p-4 transition-colors duration-150",
                  isActive
                    ? "bg-bg-elevated border-l-accent-gold"
                    : "hover:bg-bg-elevated/40 border-l-transparent",
                  isDeleting ? "pointer-events-none opacity-40" : "",
                ].join(" ")}
              >
                {/* ID + delete */}
                <div className="mb-2 flex items-start justify-between">
                  <span
                    className={`font-label-mono text-label-mono ${
                      isActive ? "text-accent-gold" : "text-accent-gold/80"
                    }`}
                  >
                    {formatId(record.id!)}
                  </span>
                  <button
                    onClick={(e) => handleDelete(e, record.id!)}
                    className="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                    aria-label={`Delete record ${formatId(record.id!)}`}
                  >
                    <span className="material-symbols-outlined text-status-error text-[16px]">
                      delete
                    </span>
                  </button>
                </div>

                {/* Title preview */}
                <p
                  className={`font-body-question mb-2 line-clamp-2 text-sm leading-snug ${
                    isActive ? "text-on-surface italic" : "text-text-muted"
                  }`}
                >
                  {record.title}
                </p>

                {/* Meta: date + model */}
                <div className="flex items-center gap-2">
                  <span className="font-label-mono text-text-muted text-[10px] tracking-wider uppercase">
                    {formatDate(record.createdAt)}
                  </span>
                  <span className="text-border-subtle text-[8px]">◆</span>
                  <span className="font-label-mono text-text-muted max-w-[90px] truncate text-[10px] uppercase">
                    {record.targetModel}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Sentinel — observed by IntersectionObserver to trigger next page load */}
        {hasMore && (
          <div
            ref={sentinelRef}
            className="flex items-center justify-center py-4"
          >
            <span className="font-label-mono text-text-muted animate-pulse text-[9px] tracking-[0.2em] uppercase">
              Loading more…
            </span>
          </div>
        )}

        {/* End-of-list marker */}
        {!hasMore && records.length > 0 && (
          <div className="flex items-center justify-center gap-2 py-4 opacity-50">
            <span className="bg-text-muted h-px flex-1" />
            <span className="font-label-mono text-accent-gold text-[9px] tracking-widest uppercase">
              End of Archive
            </span>
            <span className="bg-text-muted h-px flex-1" />
          </div>
        )}
      </div>
    </div>
  );
}
