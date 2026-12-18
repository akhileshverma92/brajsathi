import { CheckCircle2, Info, AlertCircle } from "lucide-react";
import { VerificationStatus } from "@/types";
import { cn, formatVerificationLabel } from "@/lib/utils";

interface VerificationBadgeProps {
  status: VerificationStatus;
  className?: string;
}

export function VerificationBadge({ status, className }: VerificationBadgeProps) {
  const styles: Record<VerificationStatus, string> = {
    verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
    sample: "bg-[var(--surface)] text-[var(--muted)] border-[var(--border)]",
    unverified: "bg-amber-50 text-amber-800 border-amber-200",
  };

  const Icon =
    status === "verified" ? CheckCircle2 : status === "unverified" ? AlertCircle : Info;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status],
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{formatVerificationLabel(status)}</span>
    </span>
  );
}
