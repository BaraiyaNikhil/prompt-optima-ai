import React from "react";
import SideNav from "@/components/layout/SideNav";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Prompt Archive — PromptOptimaAI",
  description: "Secure repository of your forged prompts.",
};

export default function HistoryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="relative z-10 mx-auto flex w-full flex-1">
        {/* Top-left logo box — desktop only */}
        <div className="border-border-subtle bg-bg-primary fixed top-0 left-0 z-60 hidden h-14 w-20 items-center justify-center border border-b md:flex">
          <Link
            href="/"
            aria-label="Go to Home"
            className="flex h-full w-full items-center justify-center transition-opacity hover:opacity-80"
          >
            <Image
              src="/PromptOptimaAi_logo.png"
              alt="PromptOptima AI"
              width={52}
              height={52}
              className="h-auto w-auto object-contain"
            />
          </Link>
        </div>

        <SideNav />
        <main className="flex w-full flex-1 justify-center pb-16 md:ml-20 md:pb-0">
          {children}
        </main>
      </div>
    </div>
  );
}
