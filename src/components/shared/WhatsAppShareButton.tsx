"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import {
  copyShareText,
  getWhatsAppShareUrl,
} from "@/lib/whatsapp-share";
import { cn } from "@/lib/utils";

interface WhatsAppShareButtonProps {
  text: string;
  label?: string;
  compact?: boolean;
  showCopy?: boolean;
  className?: string;
}

/**
 * 1-Tap WhatsApp Family Share button using wa.me intent with a copy fallback.
 */
export function WhatsAppShareButton({
  text,
  label = "Share on WhatsApp",
  compact = false,
  showCopy = true,
  className,
}: WhatsAppShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyShareText(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  if (compact) {
    return (
      <a
        href={getWhatsAppShareUrl(text)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        aria-label={label}
        title={label}
        className={cn(
          "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111] hover:bg-[#111111] hover:text-white transition-colors",
          className
        )}
      >
        <Share2 className="h-3.5 w-3.5" />
      </a>
    );
  }

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-2", className)}>
      <a
        href={getWhatsAppShareUrl(text)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] active:scale-95 transition-all"
      >
        <Share2 className="h-3.5 w-3.5 shrink-0" />
        <span>{label}</span>
      </a>

      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy summary"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}
