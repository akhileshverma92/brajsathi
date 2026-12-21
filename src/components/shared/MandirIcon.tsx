export function MandirIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Flag / Dhwaja */}
      <path d="M12 2.5v3" />
      <path d="M12 2.75l3.5 1.15-3.5 1.15" />
      {/* Main Shikhara Dome */}
      <path d="M8 12c0-3 1.8-5.5 4-6.5 2.2 1 4 3.5 4 6.5" />
      {/* Stepped Roof */}
      <path d="M4.5 12h15" />
      {/* Sanctuary Body */}
      <path d="M6 12v8.5h12V12" />
      {/* Arched Doorway */}
      <path d="M10 20.5v-3.5a2 2 0 0 1 4 0v3.5" />
      {/* Base */}
      <path d="M3.5 20.5h17" />
    </svg>
  );
}
