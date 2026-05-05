import Link from 'next/link';
import React from 'react';

export default function Header() {
  return (
    <header className="docked full-width border-border-subtle bg-bg-primary top-0 z-10 border-b">
      <div className="max-w-max-width mx-auto flex w-full items-center justify-between px-6 py-4">
        <Link href="/">
          <div className="font-headline-panel text-accent-gold font-bold tracking-widest uppercase">
            PROMPT OPTIMA AI
          </div>
        </Link>
      </div>
    </header>
  );
}
