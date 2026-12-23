"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  User,
  ChevronUp,
  Store,
  BookOpen,
  CalendarRange,
  Heart,
  ShieldCheck,
  ShieldAlert,
  Globe,
  X,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { MandirIcon } from "@/components/shared/MandirIcon";
import { CityEssentialsDrawer } from "@/components/shared/CityEssentialsDrawer";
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
  const isAdmin = isClient && app.isAdmin;
  const { setLanguage } = app;

  const [moreOpen, setMoreOpen] = useState(false);
  const [essentialsOpen, setEssentialsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const lastScrollY = useRef(0);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close floating menu on route change
  useEffect(() => {
    setMoreOpen(false);
    setCollapsed(false);
  }, [pathname]);

  // Collapse to Home pill while scrolling down; expand on scroll up, top, or scroll stop
  useEffect(() => {
    if (typeof window === "undefined") return;
    lastScrollY.current = window.scrollY;

    const onScroll = () => {
      if (moreOpen) {
        setCollapsed(false);
        return;
      }

      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      if (currentY <= 40) {
        setCollapsed(false);
      } else if (delta > 6) {
        setCollapsed(true);
      } else if (delta < -6) {
        setCollapsed(false);
      }

      lastScrollY.current = currentY;

      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      stopTimerRef.current = setTimeout(() => {
        setCollapsed(false);
      }, 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    };
  }, [moreOpen]);

  const primaryTabs = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/temples", label: t.nav.temples, icon: MandirIcon },
    { href: "/auth", label: "Profile", icon: User },
  ];

  const isMoreActive =
    moreOpen ||
    pathname.startsWith("/braj-verified") ||
    pathname.startsWith("/local-guide") ||
    pathname.startsWith("/travel-guide") ||
    pathname.startsWith("/plan-yatra") ||
    pathname.startsWith("/saved") ||
    pathname.startsWith("/admin");

  const moreItems = [
    { href: "/braj-verified", label: t.nav.localGuide, icon: Store },
    { href: "/travel-guide", label: t.nav.travelGuide, icon: BookOpen },
    { href: "/plan-yatra", label: t.nav.planShort, icon: CalendarRange },
    {
      href: "/saved",
      label: t.nav.saved,
      icon: Heart,
      badge: isHydrated ? savedItems.length : 0,
    },
  ];

  const navContent = (
    <>
      {/* Floating Popover Above Bottom Nav for "More" (matching dark glass theme) */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden no-print"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
        >
          {/* Tap-outside backdrop */}
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMoreOpen(false)}
            className="absolute inset-0 bg-black/30 backdrop-blur-[1px]"
          />

          {/* Floating Card Above Dock */}
          <div
            style={{ bottom: "calc(5.6rem + env(safe-area-inset-bottom))" }}
            className="absolute left-4 right-4 mx-auto max-w-sm rounded-3xl border border-white/15 bg-[#111111] p-4 text-white shadow-[0_18px_42px_rgba(0,0,0,0.42)]"
          >
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-sm font-semibold text-white">More Routes</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex min-h-[46px] items-center justify-between rounded-2xl border px-3 py-2 text-xs font-semibold transition-colors",
                      active
                        ? "border-white bg-white text-[#111111]"
                        : "border-white/10 bg-white/10 text-white/90 hover:bg-white/15"
                    )}
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0",
                          active ? "text-[#111111]" : "text-white"
                        )}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                          active
                            ? "bg-[#111111] text-white"
                            : "bg-white text-[#111111]"
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}

              {/* 1-Tap City Essentials, Helplines & Alerts */}
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setEssentialsOpen(true);
                }}
                className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/15 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20 cursor-pointer"
              >
                <ShieldAlert className="h-4 w-4 shrink-0 text-white" />
                <span>Helplines &amp; Scam Alerts</span>
              </button>

              {/* Language Switch */}
              <button
                type="button"
                onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-medium text-white/90 hover:bg-white/15 cursor-pointer"
              >
                <Globe className="h-4 w-4 shrink-0 text-white" />
                <span>
                  {language === "en" ? "हिंदी में बदलें" : "Switch to EN"}
                </span>
              </button>

              {/* Admin — strictly hidden from normal users */}
              {isAdmin && (
                <Link
                  href="/admin"
                  onClick={() => setMoreOpen(false)}
                  className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white bg-white px-4 py-2 text-xs font-semibold text-[#111111]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <CityEssentialsDrawer
        open={essentialsOpen}
        onClose={() => setEssentialsOpen(false)}
      />

      {/* Floating Pill Bottom Navigation Dock (Dark bg + Light active tab + labels) */}
      <nav
        aria-label="Mobile bottom navigation"
        style={{ bottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
        className={cn(
          "fixed left-3 right-3 z-40 mx-auto overflow-hidden rounded-[28px] border border-white/15 bg-[#111111] p-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.34)] transition-[width,max-width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden no-print",
          collapsed
            ? "ml-0 mr-auto w-14 max-w-14 rounded-full"
            : "w-[calc(100%-1.5rem)] max-w-md"
        )}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand navigation"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#111111] transition-transform duration-200 active:scale-95 cursor-pointer"
          >
            <Home className="h-5 w-5" />
          </button>
        ) : (
          <div className="grid grid-cols-5 items-center gap-1 transition-opacity duration-200">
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
                  aria-label={item.label}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-13 flex-col items-center justify-center gap-1 rounded-[22px] px-1 transition-all duration-200 active:scale-95",
                    active
                      ? "bg-white text-[#111111] shadow-xs"
                      : "text-white/75 hover:text-white"
                  )}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span className="truncate max-w-full text-[10px] font-semibold leading-none tracking-tight">
                    {item.label}
                  </span>
                </Link>
              );
            })}

            {/* 5th Item: More toggle with label */}
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-label={moreOpen ? "Close more options" : "Open more options"}
              className={cn(
                "relative flex h-13 flex-col items-center justify-center gap-1 rounded-[22px] px-1 transition-all duration-200 active:scale-95 cursor-pointer",
                isMoreActive
                  ? "bg-white text-[#111111] shadow-xs"
                  : "text-white/75 hover:text-white"
              )}
            >
              <ChevronUp
                className={cn(
                  "h-4.5 w-4.5 shrink-0 transition-transform duration-200",
                  moreOpen && "rotate-180"
                )}
              />
              <span className="text-[10px] font-semibold leading-none tracking-tight">
                {language === "hi" ? "अधिक" : "More"}
              </span>
              {isHydrated && savedItems.length > 0 && !moreOpen && (
                <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-white ring-2 ring-[#111111]" />
              )}
            </button>
          </div>
        )}
      </nav>
    </>
  );

  if (!isClient) return null;
  return createPortal(navContent, document.body);
}
