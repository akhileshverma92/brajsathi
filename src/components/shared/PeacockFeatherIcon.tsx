import { cn } from "@/lib/utils";

interface PeacockFeatherIconProps {
  className?: string;
  /** Use true on dark/black buttons to render a crisp white feather. */
  inverted?: boolean;
}

export function PeacockFeatherIcon({
  className,
  inverted = false,
}: PeacockFeatherIconProps) {
  return (
    <img
      src="/images/assest/peacock-feather-icon.svg"
      alt=""
      aria-hidden="true"
      className={cn(
        "h-4 w-4 shrink-0 object-contain select-none pointer-events-none",
        inverted && "brightness-0 invert",
        className
      )}
    />
  );
}
