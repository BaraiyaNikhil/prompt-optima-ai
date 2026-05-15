"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Pulsing dots used inside CTA buttons ───────────────────────────────────
export function LoadingDots({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[5px] ${className}`}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block h-[5px] w-[5px] rounded-full bg-current"
          animate={{ opacity: [0.2, 1, 0.2], scaleY: [0.6, 1.4, 0.6] }}
          transition={{
            duration: 1.1,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.18,
          }}
        />
      ))}
    </span>
  );
}

// ─── Scan-line beam that sweeps across the button ───────────────────────────
export function ButtonScanBeam() {
  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      initial={false}
    >
      <motion.span
        className="absolute inset-y-0 w-[60px]"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.35) 50%, transparent 100%)",
        }}
        animate={{ left: ["-60px", "calc(100% + 60px)"] }}
        transition={{
          duration: 1.6,
          repeat: Infinity,
          ease: "easeInOut",
          repeatDelay: 0.4,
        }}
      />
    </motion.span>
  );
}

// ─── Full-panel processing overlay ──────────────────────────────────────────
interface PanelLoadingOverlayProps {
  label?: string;
  sublabel?: string;
}

export function PanelLoadingOverlay({
  label = "PROCESSING",
  sublabel = "Analyzing your input with AI…",
}: PanelLoadingOverlayProps) {
  return (
    <AnimatePresence>
      <motion.div
        key="panel-overlay"
        className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 overflow-hidden"
        style={{
          background: "rgba(13,13,13,0.82)",
          backdropFilter: "blur(2px)",
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        {/* Horizontal scan line across whole overlay */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-px"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(201,168,76,0.6) 30%, #c9a84c 50%, rgba(201,168,76,0.6) 70%, transparent 100%)",
          }}
          animate={{ top: ["-2px", "calc(100% + 2px)"] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
        />

        {/* Corner accents — top-left */}
        <div
          aria-hidden="true"
          className="absolute top-6 left-6 h-6 w-6 border-t border-l"
          style={{ borderColor: "rgba(201,168,76,0.5)" }}
        />
        {/* Corner accents — bottom-right */}
        <div
          aria-hidden="true"
          className="absolute right-6 bottom-6 h-6 w-6 border-r border-b"
          style={{ borderColor: "rgba(201,168,76,0.5)" }}
        />

        {/* Center content */}
        <div className="flex flex-col items-center gap-4">
          {/* Animated bars / waveform */}
          <div className="flex h-9 items-end gap-[5px]">
            {[0.7, 1.0, 0.55, 1.0, 0.7, 0.4, 1.0, 0.55].map((amp, i) => (
              <motion.div
                key={i}
                className="w-[4px] rounded-sm"
                style={{ background: "#c9a84c" }}
                animate={{
                  scaleY: [amp * 0.3, amp, amp * 0.3],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 0.9 + i * 0.07,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: i * 0.09,
                }}
              />
            ))}
          </div>

          {/* Label */}
          <div className="flex flex-col items-center gap-1">
            <span
              className="font-label-mono text-label-mono tracking-[0.3em] uppercase"
              style={{ color: "#c9a84c" }}
            >
              {label}
            </span>
            <span
              className="font-body-output text-sm italic"
              style={{ color: "#6b6560" }}
            >
              {sublabel}
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
