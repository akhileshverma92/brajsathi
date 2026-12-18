"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Compass, Heart, Globe, Search, X, Menu, User, ShieldCheck } from "lucide-react";
import { mainNavItems, translations } from "@/data/navigation";
import { useAppContext } from "@/components/shared/AppProviders";
import { SearchBar } from "@/components/shared/SearchBar";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

export function Navbar() {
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
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-md no-print">
      <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[var(--primary)] text-white">
            <Compass className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
          </span>
          <div className="leading-tight">
            <span className="block text-base sm:text-lg font-semibold tracking-tight text-[var(--foreground)]">
              {t.brand}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {mainNavItems.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--primary)] text-white"
                    : "text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                )}
              >
                {t.nav[item.labelKey]}
              </Link>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <div className="hidden xl:block w-60">
            <SearchBar variant="navbar" />
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileMenuOpen(false);
            }}
            aria-label="Toggle search"
            className={cn(
              "h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer",
              pathname === "/" ? "hidden md:inline-flex xl:hidden" : "inline-flex xl:hidden"
            )}
          >
            {mobileSearchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          {/* Language Toggle */}
          <button
            type="button"
            onClick={() => setLanguage(language === "en" ? "hi" : "en")}
            aria-label="Switch language"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--border)] bg-white px-3 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>{language === "en" ? "EN" : "हिं"}</span>
          </button>

          {/* Tablet Menu Toggle (hidden on mobile where bottom nav handles More) */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="hidden md:inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)] active:scale-95 transition-all cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          {/* Desktop Saved Link */}
          <Link
            href="/saved"
            aria-label="Saved places"
            className={cn(
              "hidden md:inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors",
              pathname === "/saved"
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            )}
          >
            <Heart className="h-3.5 w-3.5" />
            <span>{t.nav.saved}</span>
            {isHydrated && savedItems.length > 0 && (
              <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.2 text-[10px] font-semibold text-white">
                {savedItems.length}
              </span>
            )}
          </Link>

          {/* Admin Link — only visible when signed in as admin */}
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                "hidden md:inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors",
                pathname === "/admin"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>
          )}

          {/* Account / Sign In */}
          <Link
            href="/auth"
            aria-label={user ? "Account" : "Sign In"}
            className={cn(
              "hidden md:inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors",
              pathname === "/auth"
                ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                : "border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            )}
          >
            <User className="h-3.5 w-3.5" />
            <span>{user ? (user.displayName?.split(" ")[0] || "Account") : "Sign In"}</span>
          </Link>
        </div>
      </div>

      {/* Expandable Search Drawer */}
      {mobileSearchOpen && (
        <div
          className={cn(
            "border-t border-[var(--border)] bg-white px-4 py-3",
            pathname === "/" ? "hidden md:block xl:hidden" : "xl:hidden"
          )}
        >
          <div className="mx-auto max-w-2xl">
            <SearchBar variant="navbar" />
          </div>
        </div>
      )}

      {/* Compact Tablet Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile menu"
          className="hidden md:block lg:hidden border-t border-[var(--border)] bg-white px-4 py-3"
        >
          <div className="grid grid-cols-2 gap-2">
            {mainNavItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex min-h-[44px] items-center justify-center rounded-2xl border px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
                  )}
                >
                  {t.nav[item.labelKey]}
                </Link>
              );
            })}
            <Link
              href="/saved"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--foreground)]"
            >
              <Heart className="h-4 w-4 text-[var(--accent)]" />
              <span>{t.nav.saved}</span>
            </Link>
            <Link
              href="/auth"
              onClick={() => setMobileMenuOpen(false)}
              className="col-span-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-medium text-[var(--foreground)]"
            >
              <User className="h-4 w-4" />
              <span>{user ? (user.displayName || "Account") : "Sign In"}</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-3 py-2 text-sm font-semibold text-[var(--accent)]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Admin Dashboard</span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
