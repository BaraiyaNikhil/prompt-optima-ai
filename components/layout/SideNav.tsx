"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  icon: string;
  href: string | null;
  label: string;
  disabled?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    icon: "settings_input_component",
    href: "/optimize",
    label: "Optimization",
  },
  {
    icon: "local_library",
    href: null,
    label: "Library — Coming Soon",
    disabled: true,
  },
];

export default function SideNav() {
  const pathname = usePathname();

  return (
    <nav
      className="border-border-subtle bg-bg-primary fixed top-0 left-0 z-20 hidden h-full w-20 flex-col items-center border-r md:flex"
      aria-label="Main navigation"
    >
      {/* Top spacer — accounts for header height (56px) */}
      <div className="h-14 w-full shrink-0" />

      {/* Brand rotated label */}
      <div className="font-headline-panel text-accent-gold my-15 -rotate-90 text-sm font-bold tracking-widest whitespace-nowrap uppercase select-none">
        REFINERY
      </div>

      {/* Nav Items */}
      <div className="flex w-full flex-1 flex-col space-y-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.href !== null && pathname === item.href;

          const iconEl = (
            <span
              className="material-symbols-outlined"
              style={{
                fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0",
              }}
            >
              {item.icon}
            </span>
          );

          const baseClass = `group relative flex w-full justify-center border-l-4 py-4 transition-all duration-150 ease-in-out`;
          const activeClass =
            "text-accent-gold bg-bg-elevated border-accent-gold";
          const inactiveClass =
            "text-text-muted hover:bg-bg-surface hover:text-text-warm-white border-transparent";
          const disabledClass =
            "text-text-muted cursor-not-allowed border-transparent opacity-50";

          const tooltip = (
            <span className="bg-bg-elevated border-border-subtle text-text-warm-white font-label-mono pointer-events-none absolute top-1/2 left-full ml-3 -translate-y-1/2 border px-3 py-1.5 text-[10px] tracking-widest whitespace-nowrap uppercase opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100">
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
              {iconEl}
              {tooltip}
            </Link>
          );
        })}
      </div>

      {/* Version tag */}
      <div className="mt-auto pb-4">
        <div className="font-label-mono text-text-muted mb-16 -rotate-90 text-xs tracking-tighter whitespace-nowrap uppercase opacity-50">
          V 0.0.1-ALPHA
        </div>
      </div>
    </nav>
  );
}
