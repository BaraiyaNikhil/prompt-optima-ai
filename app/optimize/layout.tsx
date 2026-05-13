import React from "react";
import SideNav from "@/components/layout/SideNav";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Optimize Prompt - PromptOptimaAI",
  description: "AI prompt optimizer",
};

export default function OptimizeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="relative z-10 mx-auto flex w-full flex-1">
        {/* Top Left Logo Box */}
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
        {/* Header is rendered inside the page (needs client state for onReset/hasSession) */}
        <main className="flex w-full flex-1 justify-center pb-16 md:pb-0 md:ml-20">
          {children}
        </main>
      </div>
    </div>
  );
}
