"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Compass } from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { EARLY_ACCESS_MODE } from "@/lib/early-access";
import { useIsClient } from "@/lib/use-is-client";

interface EarlyAccessGateProps {
  chromeTop: React.ReactNode;
  chromeBottom: React.ReactNode;
  children: React.ReactNode;
}

const PUBLIC_EARLY_ACCESS_ROUTES = ["/early-access", "/auth"];

export function EarlyAccessGate({
  chromeTop,
  chromeBottom,
  children,
}: EarlyAccessGateProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isClient = useIsClient();
  const { isAdmin, authLoading } = useAppContext();

  const isAllowedPublicRoute = PUBLIC_EARLY_ACCESS_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  useEffect(() => {
    if (!EARLY_ACCESS_MODE || !isClient || authLoading) return;
    if (!isAdmin && !isAllowedPublicRoute) {
      router.replace("/early-access");
    } else if (isAdmin && pathname === "/early-access") {
      router.replace("/");
    }
  }, [isClient, authLoading, isAdmin, isAllowedPublicRoute, pathname, router]);

  if (!EARLY_ACCESS_MODE) {
    return (
      <>
        {chromeTop}
        <main className="flex-1">{children}</main>
        {chromeBottom}
      </>
    );
  }

  // Admin has full access to every page and full navigation chrome
  if (isClient && !authLoading && isAdmin) {
    return (
      <>
        {chromeTop}
        <main className="flex-1">{children}</main>
        {chromeBottom}
      </>
    );
  }

  // Public visitors on /early-access or /auth see only that page (no app nav chrome)
  if (isAllowedPublicRoute) {
    return <main className="flex-1">{children}</main>;
  }

  // While checking auth or redirecting non-admin visitors, never flash locked pages
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--background)] px-4 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary)] text-white animate-pulse">
        <Compass className="h-5 w-5" />
      </span>
      <p className="text-xs font-medium text-[var(--muted)]">
        Loading Braj Saarthi...
      </p>
    </div>
  );
}
