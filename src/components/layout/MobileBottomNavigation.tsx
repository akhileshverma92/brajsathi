"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  CalendarRange,
  MoreHorizontal,
  Building2,
  Store,
  BookOpen,
  Heart,
  User,
  ShieldCheck,
  Globe,
  X,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { translations } from "@/data/navigation";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

export function MobileBottomNavigation() {
  const pathname = usePathname();
  const app = useAppContext();
  const isClient = useIsClient();
  const language = isClient ? app.language : "en";
  const t = isClient ? app.t : translations.en;
  const savedItems = isClient ? app.savedItems : [];
  const isHydrated = isClient && app.isHydrated;
  const user = isClient ? app.user : null;
  const isAdmin = isClient && app.isAdmin;
  const { setLanguage } = app;
  const [moreOpen, setMoreOpen] = useState(false);

  // Close sheet on route change
  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const primaryTabs = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/temples", label: t.nav.temples, icon: Building2 },
    // { href: "/plan-yatra", label: t.nav.planShort, icon: CalendarRange }, // Hidden for now
  ];

  const isMoreActive =
    moreOpen ||
    pathname.startsWith("/local-guide") ||
    pathname.startsWith("/travel-guide") ||
    pathname.startsWith("/saved") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/admin");

  const moreItems = [
    { href: "/local-guide", label: t.nav.localGuide, icon: Store },
    { href: "/travel-guide", label: t.nav.travelGuide, icon: BookOpen },
    {
      href: "/saved",
      label: t.nav.saved,
      icon: Heart,
      badge: isHydrated ? savedItems.length : 0,
    },
    {
      href: "/auth",
      label: user ? user.displayName?.split(" ")[0] || "Account" : "Sign In",
      icon: User,
    },
  ];

  return (
    <>
      {/* Mobile Bottom Sheet Modal for "More" */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden no-print"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
        >
          {/* Backdrop */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-black/35 backdrop-blur-[2px] transition-opacity"
          />

          {/* Bottom Sheet */}
          <div className="absolute bottom-0 left-0 right-0 rounded-t-[28px] border-t border-[var(--border)] bg-white px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[var(--border)]" />

            <div className="flex items-center justify-between pb-3">
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                More in Braj Saarthi
              </h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--foreground)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex min-h-[52px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-sm font-medium transition-colors",
                      active
                        ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                        : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] active:bg-[var(--surface-muted)]"
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-white" : "text-[var(--accent)]"
                        )}
                      />
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                          active
                            ? "bg-white text-[var(--primary)]"
                            : "bg-[var(--accent-soft)] text-[var(--accent)]"
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}

              {/* Language Switch */}
              <button
                type="button"
                onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                className="flex min-h-[52px] items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-sm font-medium text-[var(--foreground)] active:bg-[var(--surface-muted)] cursor-pointer"
              >
                <Globe className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>{language === "en" ? "हिंदी में बदलें" : "Switch to EN"}</span>
              </button>

              {/* Admin — strictly hidden from normal users */}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMoreOpen(false)}
                  className="col-span-2 flex min-h-[50px] items-center justify-center gap-2 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 py-2.5 text-sm font-semibold text-[var(--accent)]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4-Tab Fixed Bottom Navigation */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border)] bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden no-print"
      >
        <div className="grid grid-cols-4">
          {primaryTabs.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex min-h-[58px] flex-col items-center justify-center gap-1 py-2 text-[11px] transition-all active:scale-95",
                  active
                    ? "text-[var(--foreground)] font-semibold"
                    : "text-[var(--muted)] font-medium"
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    active && "bg-[var(--accent-soft)] text-[var(--accent)]"
                  )}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span>{item.label}</span>
              </Link>
            );
          })}

          {/* 4th Tab: More */}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            aria-label="More navigation options"
            className={cn(
              "relative flex min-h-[58px] flex-col items-center justify-center gap-1 py-2 text-[11px] transition-all active:scale-95 cursor-pointer",
              isMoreActive
                ? "text-[var(--foreground)] font-semibold"
                : "text-[var(--muted)] font-medium"
            )}
          >
            <div
              className={cn(
                "relative flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                isMoreActive && "bg-[var(--accent-soft)] text-[var(--accent)]"
              )}
            >
              <MoreHorizontal className="h-4.5 w-4.5" />
              {isHydrated && savedItems.length > 0 && (
                <span className="absolute right-1.5 top-0.5 h-2 w-2 rounded-full bg-[var(--accent)]" />
              )}
            </div>
            <span>{language === "hi" ? "अन्य" : "More"}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
