"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const GLITCH_CHARS = "!<>-_\\/[]{}—=+*^?#@$%&";

function useGlitchText(target: string, duration = 1200) {
  const [displayed, setDisplayed] = useState(target);
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    let frame = 0;
    let raf: number;

    const startGlitch = () => {
      setIsGlitching(true);
      const totalFrames = Math.floor(duration / 16);

      const tick = () => {
        frame++;
        const progress = frame / totalFrames;
        const resolved = Math.floor(progress * target.length);

        setDisplayed(
          target
            .split("")
            .map((char, i) => {
              if (i < resolved) return char;
              return GLITCH_CHARS[
                Math.floor(Math.random() * GLITCH_CHARS.length)
              ];
            })
            .join("")
        );

        if (frame < totalFrames) {
          raf = requestAnimationFrame(tick);
        } else {
          setDisplayed(target);
          setIsGlitching(false);
        }
      };

      raf = requestAnimationFrame(tick);
    };

    const loop = setInterval(
      () => {
        frame = 0;
        startGlitch();
      },
      4000 + Math.random() * 2000
    );

    startGlitch();
    return () => {
      clearInterval(loop);
      cancelAnimationFrame(raf);
    };
  }, [target, duration]);

  return { displayed, isGlitching };
}

const TERMINAL_LINES = [
  { delay: 0.8, text: "$ resolve_route --path=/unknown", type: "cmd" },
  {
    delay: 1.2,
    text: "→ ERROR: Route descriptor not found in registry",
    type: "err",
  },
  {
    delay: 1.6,
    text: "→ Trace: null pointer at navigation stack [0x404]",
    type: "err",
  },
  { delay: 2.0, text: "$ fallback_handler --mode=graceful", type: "cmd" },
  {
    delay: 2.4,
    text: "→ STATUS: Rendering recovery interface...",
    type: "info",
  },
  { delay: 2.8, text: "▋", type: "cursor" },
];

export default function NotFound() {
  const { displayed: glitch404 } = useGlitchText("404", 900);
  const [showLines, setShowLines] = useState<boolean[]>(
    TERMINAL_LINES.map(() => false)
  );

  useEffect(() => {
    TERMINAL_LINES.forEach((line, i) => {
      const timer = setTimeout(() => {
        setShowLines((prev) => {
          const next = [...prev];
          next[i] = true;
          return next;
        });
      }, line.delay * 1000);
      return () => clearTimeout(timer);
    });
  }, []);

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6">
      {/* Scan-line overlay */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0.18) 4px)",
          mixBlendMode: "multiply",
        }}
      />

      {/* Ambient gold glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 40%, rgba(230,195,100,0.07) 0%, transparent 70%)",
        }}
      />

      {/* Corner decorators */}
      <CornerDecorators />

      {/* Content */}
      <div className="relative z-20 flex w-full max-w-3xl flex-col items-center gap-4 text-center">
        {/* Status badge */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <span
            className="font-label-mono text-label-mono border-status-error/40 text-status-error inline-flex items-center gap-2 border px-4 py-1.5 tracking-widest uppercase"
            style={{ fontSize: "10px" }}
          >
            <span className="bg-status-error inline-block h-1.5 w-1.5 animate-pulse rounded-full" />
            SYSTEM ERROR · CODE 0x404
          </span>
        </motion.div>

        {/* Giant 404 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="relative select-none"
        >
          <span
            className="font-display-hero text-text-warm-white/10 absolute inset-0 flex items-center justify-center"
            style={{
              fontSize: "clamp(140px, 28vw, 280px)",
              fontFamily: "var(--font-playfair)",
              lineHeight: 1,
              transform: "translate(4px, 4px)",
              color: "rgba(230,195,100,0.06)",
            }}
            aria-hidden
          >
            404
          </span>
          <span
            className="font-display-hero relative z-10"
            style={{
              fontSize: "clamp(140px, 28vw, 280px)",
              fontFamily: "var(--font-playfair)",
              lineHeight: 1,
              background:
                "linear-gradient(135deg, #e6c364 0%, #c9a84c 40%, #f0d88a 60%, #c9a84c 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {glitch404}
          </span>
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: 0.35 }}
          className="space-y-3"
        >
          <h1
            className="font-display-hero text-text-warm-white"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(22px, 4vw, 36px)",
              lineHeight: 1.2,
            }}
          >
            Command Not Found.
            <br />
            <span className="text-accent-gold italic">
              The route dissolved.
            </span>
          </h1>
          <p
            className="font-body-question text-text-muted mx-auto max-w-md"
            style={{ fontSize: "15px", lineHeight: 1.7 }}
          >
            The page you requested doesn&apos;t exist in the registry. It may
            have been removed, renamed, or never allocated in the first place.
          </p>
        </motion.div>

        {/* Terminal block */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.55 }}
          className="border-border-subtle bg-surface-container-lowest w-full border p-5 text-left"
          style={{ fontFamily: "var(--font-dm-mono)" }}
        >
          <div
            className="text-text-muted mb-3 flex items-center gap-2"
            style={{ fontSize: "10px", letterSpacing: "0.12em" }}
          >
            <span className="bg-status-error inline-block h-2 w-2 rounded-full" />
            <span className="bg-accent-gold/60 inline-block h-2 w-2 rounded-full" />
            <span className="bg-status-success/60 inline-block h-2 w-2 rounded-full" />
            <span className="ml-2 uppercase opacity-50">
              PROMPTOPTIMAAI · SHELL v1.0
            </span>
          </div>
          <div
            className="space-y-1 overflow-hidden"
            style={{
              fontSize: "12px",
              height: `${TERMINAL_LINES.length * 12 * 1.7}px`,
            }}
          >
            {TERMINAL_LINES.map((line, i) =>
              showLines[i] ? (
                <div
                  key={i}
                  className={
                    line.type === "cmd"
                      ? "text-accent-gold"
                      : line.type === "err"
                        ? "text-status-error"
                        : line.type === "cursor"
                          ? "text-accent-gold animate-pulse"
                          : "text-on-surface-variant"
                  }
                  style={{
                    lineHeight: 1.7,
                    opacity: line.type === "info" ? 0.7 : 1,
                  }}
                >
                  {line.text}
                </div>
              ) : null
            )}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.75 }}
          className="flex flex-col items-center gap-4 sm:flex-row"
        >
          <Link
            href="/"
            id="back-to-home-btn"
            className="gold-button bg-accent-gold text-bg-primary font-label-mono text-label-mono border-accent-gold flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-none border px-8 tracking-widest uppercase sm:w-auto"
          >
            <span className="material-symbols-outlined text-sm">home</span>
            Return to Base
          </Link>
          <Link
            href="/optimize"
            id="go-to-optimize-btn"
            className="font-label-mono text-label-mono text-text-muted border-border-subtle hover:border-accent-gold/40 hover:text-accent-gold flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-none border bg-transparent px-8 tracking-widest uppercase transition-colors duration-200 sm:w-auto"
          >
            <span className="material-symbols-outlined text-sm">
              auto_fix_high
            </span>
            Start Optimizing
          </Link>
        </motion.div>

        {/* Bottom tag */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 1.1 }}
          className="font-label-mono text-text-muted"
          style={{ fontSize: "10px", letterSpacing: "0.1em" }}
        >
          © 2026 PROMPTOPTIMAAI · ALL ROUTES REQUIRE AUTHORIZATION
        </motion.p>
      </div>
    </main>
  );
}

function CornerDecorators() {
  const cornerClass =
    "pointer-events-none absolute z-20 h-8 w-8 border-accent-gold/30";
  return (
    <>
      <div
        aria-hidden
        className={`${cornerClass} top-6 left-6 border-t border-l`}
      />
      <div
        aria-hidden
        className={`${cornerClass} top-6 right-6 border-t border-r`}
      />
      <div
        aria-hidden
        className={`${cornerClass} bottom-6 left-6 border-b border-l`}
      />
      <div
        aria-hidden
        className={`${cornerClass} right-6 bottom-6 border-r border-b`}
      />
    </>
  );
}
