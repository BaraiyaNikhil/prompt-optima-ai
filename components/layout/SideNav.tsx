"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

interface NavItem {
  icon: string;
  href: string | null;
  label: string;
  disabled?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    icon: "home",
    href: "/",
    label: "Home",
  },
  {
    icon: "settings_input_component",
    href: "/optimize",
    label: "Optimization",
  },
  {
    icon: "history",
    href: "/history",
    label: "History",
  },
];

export default function SideNav() {
  const pathname = usePathname();

  return (
    <nav
      className="border-border-subtle bg-bg-primary/95 fixed bottom-0 left-0 z-50 flex h-16 w-full flex-row border-t backdrop-blur-sm md:top-0 md:bottom-auto md:h-full md:w-20 md:flex-col md:border-t-0 md:border-r"
      aria-label="Main navigation"
    >
      {/* Top spacer — accounts for header height (56px) - Desktop only */}
      <div className="hidden h-14 w-full shrink-0 md:block" />

      {/* Brand rotated label - Desktop only */}
      <div className="font-headline-panel text-accent-gold my-15 hidden -rotate-90 text-sm font-bold tracking-widest whitespace-nowrap uppercase select-none md:block">
        REFINERY
      </div>

      {/* Nav Items */}
      <div className="flex h-full flex-1 flex-row md:h-auto md:w-full md:flex-col md:space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href !== null && pathname === item.href;

          const iconEl = (
            <div className="relative z-10 flex flex-col items-center justify-center gap-1">
              <span
                className="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover:scale-110 group-active:scale-95 md:text-[24px]"
                style={{
                  fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
                }}
              >
                {item.icon}
              </span>
              <span className="font-label-mono text-[9px] font-semibold tracking-wider uppercase md:hidden">
                {item.label.split("—")[0].trim()}
              </span>
            </div>
          );

          const baseClass = `group relative flex items-center justify-center transition-colors duration-200 ease-in-out
            flex-1 md:flex-none md:w-full h-full md:h-auto md:py-4
          `;
          const activeClass = "text-accent-gold";
          const inactiveClass =
            "text-text-muted hover:bg-bg-surface hover:text-text-warm-white";
          const disabledClass = "text-text-muted cursor-not-allowed opacity-40";

          const tooltip = (
            <span className="bg-bg-elevated border-border-subtle text-text-warm-white font-label-mono pointer-events-none absolute top-1/2 left-full ml-3 hidden -translate-y-1/2 border px-3 py-1.5 text-[10px] tracking-widest whitespace-nowrap uppercase opacity-0 shadow-2xl transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100 md:block">
              {item.label}
            </span>
          );

          if (item.disabled) {
            return (
              <div
                key={item.icon}
                className={`${baseClass} ${disabledClass}`}
                aria-label={item.label}
                aria-disabled="true"
              >
                {/* Disabled pattern overlay for industrial feel */}
                <div className="from-text-muted absolute inset-0 bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] to-transparent bg-size-[4px_4px] opacity-[0.03]" />
                {iconEl}
                {tooltip}
              </div>
            );
          }

          return (
            <Link
              key={item.icon}
              href={item.href!}
              className={`${baseClass} ${isActive ? activeClass : inactiveClass}`}
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && (
                <>
                  {/* Highlight Line */}
                  <motion.div
                    layoutId="activeNavLine"
                    className="bg-accent-gold absolute top-0 left-0 h-[3px] w-full md:h-full md:w-[3px]"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                  {/* Glow/Background for active state */}
                  <motion.div
                    layoutId="activeNavBg"
                    className="bg-accent-gold/10 absolute inset-0 mix-blend-screen"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                </>
              )}
              {iconEl}
              {tooltip}
            </Link>
          );
        })}
      </div>

      {/* Version tag - Desktop only */}
      <div className="mt-auto hidden pb-6 md:block">
        <div className="font-label-mono text-text-muted mb-16 -rotate-90 text-xs tracking-widest whitespace-nowrap uppercase opacity-40 mix-blend-difference">
          V 0.0.1-ALPHA
        </div>
      </div>
    </nav>
  );
}
