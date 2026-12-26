"use client";

import { Heart } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { SavedItemType } from "@/types";
import { cn } from "@/lib/utils";

interface SaveButtonProps {
  id: string;
  type: SavedItemType;
  title: string;
  subtitle: string;
  image: string;
  href: string;
  variant?: "icon" | "pill";
  className?: string;
}

export function SaveButton({
  id,
  type,
  title,
  subtitle,
  image,
  href,
  variant = "icon",
  className,
}: SaveButtonProps) {
  const { isSaved, toggleSave, t } = useAppContext();
  const saved = isSaved(id);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave({ id, type, title, subtitle, image, href });
  };

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium glass-pill ios-press hover:bg-white cursor-pointer",
          saved ? "text-[#111111]" : "text-[#111111]",
          className
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        <span>{saved ? t.common.saved : t.common.save}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? `Remove ${title} from saved` : `Save ${title}`}
      aria-pressed={saved}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full glass-bubble-btn ios-press hover:bg-white cursor-pointer",
        saved ? "text-[#111111]" : "text-[#111111]/85 hover:text-[#111111]",
        className
      )}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-current")} />
    </button>
  );
}
