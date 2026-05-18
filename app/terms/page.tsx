"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function TermsPage() {
  return (
    <main className="relative flex min-h-screen flex-col px-6 pt-24 pb-12 sm:px-12 md:pl-32 lg:px-40 xl:px-64">
      {/* Scan-line overlay */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-10"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.18) 2px, rgba(0,0,0,0.18) 4px)",
          mixBlendMode: "multiply",
        }}
      />

      {/* Content */}
      <div className="relative z-20 flex w-full max-w-4xl flex-col gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-4"
        >
          <div className="font-label-mono text-accent-gold text-xs tracking-[0.2em] uppercase">
            Legal Directory
          </div>
          <h1
            className="font-display-hero text-text-warm-white"
            style={{
              fontFamily: "var(--font-playfair)",
              fontSize: "clamp(32px, 5vw, 56px)",
              lineHeight: 1.1,
            }}
          >
            Terms of Service
          </h1>
          <p className="font-body-question text-text-muted max-w-2xl text-base leading-relaxed">
            Effective Date: May 18, 2026. By accessing or using PromptOptimaAI,
            you agree to be bound by these terms.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="border-border-subtle bg-surface-container-lowest mt-4 space-y-8 border p-6 sm:p-10"
        >
          <section className="space-y-3">
            <h2 className="font-label-mono text-text-warm-white text-sm tracking-widest uppercase">
              1. Acceptance of Terms
            </h2>
            <p className="text-text-muted text-sm leading-relaxed">
              By accessing and using PromptOptimaAI (the "Service"), you accept
              and agree to be bound by the terms and provision of this
              agreement. If you do not agree to abide by the above, please do
              not use this service.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-label-mono text-text-warm-white text-sm tracking-widest uppercase">
              2. Description of Service
            </h2>
            <p className="text-text-muted text-sm leading-relaxed">
              PromptOptimaAI provides a tool for optimizing and refining AI
              prompts using advanced models. The Service is provided "as is" and
              "as available". We reserve the right to modify or discontinue the
              Service at any time without prior notice.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-label-mono text-text-warm-white text-sm tracking-widest uppercase">
              3. Privacy Policy & Data Usage
            </h2>
            <p className="text-text-muted text-sm leading-relaxed">
              Your use of the Service is subject to our Privacy practices. We
              store prompt history locally on your device via IndexedDB (Dexie).
              We do not transmit this personal data to remote servers beyond the
              necessity of utilizing third-party AI APIs (such as OpenRouter)
              for prompt refinement. Please be mindful not to input sensitive or
              personally identifiable information into the prompt optimizer.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-label-mono text-text-warm-white text-sm tracking-widest uppercase">
              4. Limitations of Liability
            </h2>
            <p className="text-text-muted text-sm leading-relaxed">
              In no event shall PromptOptimaAI, its developers, or its
              affiliates be liable for any direct, indirect, incidental,
              special, or consequential damages resulting from the use or
              inability to use the Service.
            </p>
          </section>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="pt-4"
        >
          <Link
            href="/"
            className="font-label-mono text-label-mono text-text-muted border-border-subtle hover:border-accent-gold/40 hover:text-accent-gold inline-flex h-12 cursor-pointer items-center justify-center gap-2 border bg-transparent px-8 tracking-widest uppercase transition-colors duration-200"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            Return to Home
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
