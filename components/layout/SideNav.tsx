import React from 'react';

export default function SideNav() {
  return (
    <nav className="border-border-subtle bg-bg-primary fixed top-0 left-0 z-20 hidden h-full w-20 flex-col items-center space-y-8 border-r py-8 md:flex">
      <div className="font-headline-panel text-accent-gold mt-12 mb-12 -rotate-90 text-sm font-bold tracking-widest whitespace-nowrap uppercase">
        REFINERY
      </div>
      <div className="mt-8 flex w-full flex-1 flex-col space-y-6">
        <button className="text-accent-gold bg-bg-elevated border-accent-gold flex w-full justify-center border-l-4 py-4 transition-all duration-150 ease-in-out">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 1" }}
          >
            settings_input_component
          </span>
        </button>
        <button className="text-text-muted hover:bg-bg-surface hover:text-text-warm-white flex w-full justify-center border-l-4 border-transparent py-4 transition-all duration-150 ease-in-out">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 0" }}
          >
            quiz
          </span>
        </button>
        <button className="text-text-muted hover:bg-bg-surface hover:text-text-warm-white flex w-full justify-center border-l-4 border-transparent py-4 transition-all duration-150 ease-in-out">
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: "'FILL' 0" }}
          >
            precision_manufacturing
          </span>
        </button>
      </div>
      <div className="mt-auto pb-4">
        <div className="font-label-mono text-text-muted mb-16 rotate-90 text-xs tracking-tighter whitespace-nowrap uppercase">
          V 0.0.1-ALPHA
        </div>
      </div>
    </nav>
  );
}
