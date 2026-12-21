import { cn } from "@/lib/utils";

interface AppLoaderProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

const SIZE_CLASSES = {
  sm: "h-5 w-5 border-2",
  md: "h-9 w-9 border-[2.5px]",
  lg: "h-11 w-11 border-[3px]",
};

export function AppLoader({
  className,
  size = "md",
  fullScreen = false,
}: AppLoaderProps) {
  const spinner = (
    <div
      role="status"
      aria-label="Loading"
      className={cn("relative inline-flex items-center justify-center", className)}
    >
      <span
        className={cn(
          "block rounded-full border-[var(--border)] border-t-[var(--accent)] border-r-[var(--primary)] animate-spin",
          SIZE_CLASSES[size]
        )}
      />
      <span className="sr-only">Loading</span>
    </div>
  );

  if (!fullScreen) return spinner;

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[var(--background)]">
      {spinner}
    </div>
  );
}
