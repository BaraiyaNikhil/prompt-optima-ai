"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import chatGptLogo from "@/resources/chatgpt-icon.svg";
import claudeLogo from "@/resources/claude-icon.svg";
import geminiLogo from "@/resources/gemini-icon.svg";

interface CopyActionModalProps {
  children: React.ReactElement<{ onClick?: React.MouseEventHandler }>;
  prompt: string;
  placement?: "top" | "bottom" | "top-end" | "bottom-end";
  className?: string;
}

export default function CopyActionModal({
  children,
  prompt,
  placement = "top",
  className = "",
}: CopyActionModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset copied state when modal opens
  useEffect(() => {
    if (isOpen) {
      setCopied(false);
    }
  }, [isOpen]);

  // Handle click outside to close the modal
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // silently fail
    }
  };

  const handleOpenToChat = (url: string) => {
    handleCopyToClipboard(); // Always copy before opening
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const modalOptions = [
    {
      id: "copy",
      icon: copied ? "check" : "content_copy",
      label: copied ? "Copied!" : "Copy to Clipboard",
      onClick: handleCopyToClipboard,
      showExternalIcon: false,
      isMaterialIcon: true,
    },
    {
      id: "chatgpt",
      logo: chatGptLogo,
      label: "Send to ChatGPT",
      onClick: () =>
        handleOpenToChat(
          `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`
        ),
      showExternalIcon: true,
      isMaterialIcon: false,
    },
    {
      id: "claude",
      logo: claudeLogo,
      label: "Send to Claude",
      onClick: () =>
        handleOpenToChat(
          `https://claude.ai/new?q=${encodeURIComponent(prompt)}`
        ),
      showExternalIcon: true,
      isMaterialIcon: false,
    },
    {
      id: "gemini",
      logo: geminiLogo,
      label: "Send to Gemini",
      onClick: () =>
        handleOpenToChat(
          `https://gemini.google.com/app?q=${encodeURIComponent(prompt)}`
        ),
      showExternalIcon: true,
      isMaterialIcon: false,
    },
  ];

  let positionClasses = "";
  if (placement === "top")
    positionClasses = "bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2";
  if (placement === "bottom")
    positionClasses = "top-[calc(100%+8px)] left-1/2 -translate-x-1/2";
  if (placement === "top-end")
    positionClasses = "bottom-[calc(100%+8px)] right-0";
  if (placement === "bottom-end")
    positionClasses = "top-[calc(100%+8px)] right-0";

  return (
    <div className={`relative flex ${className}`} ref={containerRef}>
      {React.cloneElement(children, {
        onClick: (e: React.MouseEvent) => {
          children.props.onClick?.(e);
          setIsOpen(!isOpen);
        },
      })}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.95,
              y: placement.includes("top") ? 5 : -5,
            }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.95,
              y: placement.includes("top") ? 5 : -5,
            }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={`border-border-subtle bg-bg-surface absolute z-50 flex w-64 flex-col gap-1 rounded border p-1.5 shadow-xl ${positionClasses}`}
          >
            {modalOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => {
                  option.onClick();
                  if (option.id !== "copy") setIsOpen(false);
                }}
                className="group/option flex w-full items-center justify-between rounded px-3 py-2.5 transition-colors duration-200 hover:bg-black/20"
              >
                <div className="flex items-center gap-3">
                  {option.isMaterialIcon ? (
                    <span className="material-symbols-outlined text-text-muted group-hover/option:text-accent-gold">
                      {option.icon}
                    </span>
                  ) : option.logo ? (
                    <Image
                      src={option.logo}
                      alt={`${option.label} logo`}
                      className="h-6 w-6 object-contain"
                    />
                  ) : (
                    <div className="border-border-subtle group-hover/option:border-accent-gold h-4 w-4 rounded-[2px] border bg-white/5 transition-colors" />
                  )}
                  <span className="font-label-mono text-text-warm-white group-hover/option:text-accent-gold text-[11px] tracking-wider uppercase">
                    {option.label}
                  </span>
                </div>
                {option.showExternalIcon && (
                  <span className="material-symbols-outlined text-text-muted group-hover/option:text-accent-gold text-[14px]">
                    open_in_new
                  </span>
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
