"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Database,
  LogIn,
  LogOut,
  Mail,
  Lock,
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
  Heart,
  CalendarRange,
  Globe,
  ShieldCheck,
  ChevronRight,
  Compass,
  Store,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { usePlace } from "@/components/shared/PlaceProvider";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ClaimPlaceModal } from "@/components/shared/ClaimPlaceModal";
import { SuggestTempleModal } from "@/components/shared/SuggestTempleModal";
import { SuggestDestinationModal } from "@/components/shared/SuggestDestinationModal";
import { fetchMyCityModerator } from "@/lib/firestore-data";
import type { CityModerator } from "@/types";
import { cn } from "@/lib/utils";

export default function AuthPage() {
  const {
    user,
    isAdmin,
    authLoading,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signOutUser,
    savedItems,
    savedItineraries,
    language,
    setLanguage,
  } = useAppContext();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimOpen, setClaimOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestDestOpen, setSuggestDestOpen] = useState(false);
  const [fellow, setFellow] = useState<CityModerator | null>(null);
  const [uidCopied, setUidCopied] = useState(false);
  const { activePlace } = usePlace();

  useEffect(() => {
    if (!user?.uid) {
      setFellow(null);
      return;
    }
    let mounted = true;
    fetchMyCityModerator(user.uid).then((mod) => {
      if (mounted) setFellow(mod && mod.isActive ? mod : null);
    });
    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const handleCopyUid = async () => {
    if (!user?.uid || !navigator.clipboard) return;
    await navigator.clipboard.writeText(user.uid);
    setUidCopied(true);
    window.setTimeout(() => setUidCopied(false), 2000);
  };

  const formatAuthError = (err: unknown): string => {
    const msg = err instanceof Error ? err.message : "Authentication failed.";
    if (msg.includes("CONFIGURATION_NOT_FOUND") || msg.includes("configuration-not-found")) {
      return "Firebase Authentication is not enabled yet for project vrindavanchale-7969a. Open Firebase Console → Authentication → Get Started and enable Email/Password & Google.";
    }
    if (msg.includes("operation-not-allowed")) {
      return "This sign-in method is disabled. Enable Email/Password or Google in Firebase Console → Authentication → Sign-in method.";
    }
    if (msg.includes("unauthorized-domain")) {
      return "This domain is not authorized in Firebase Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
    }
    return msg;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "signin") {
        await signInWithEmail(email, password);
      } else {
        await signUpWithEmail(email, password, name);
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pt-6 pb-28 sm:px-6 sm:py-10">
      <Breadcrumbs items={[{ label: user ? "Profile" : "Sign In" }]} />

      {authLoading ? (
        <div className="rounded-3xl border border-[var(--border)] bg-white p-8 text-center text-sm text-[var(--muted)]">
          Checking authentication status...
        </div>
      ) : user ? (
        <div className="space-y-5">
          {/* Profile Header Card */}
          <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-white shadow-[var(--shadow-card)]">
            <div className="h-20 bg-gradient-to-r from-[#fde6d2] via-[#fff3e6] to-[#f8dec4]" />
            <div className="px-5 pb-6 sm:px-7">
              <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-3.5">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || "Profile"}
                      className="h-20 w-20 rounded-2xl border-4 border-white object-cover shadow-md bg-white"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-[var(--accent)] text-white font-serif text-3xl font-bold shadow-md">
                      {(user.displayName || user.email || "B")[0].toUpperCase()}
                    </div>
                  )}
                  <div className="pb-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="font-serif text-2xl font-bold text-[var(--foreground)] truncate">
                        {user.displayName || "Braj Yatri"}
                      </h1>
                      {isAdmin && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                          <ShieldCheck className="h-3 w-3" />
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--muted)] truncate">
                      {user.email}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Cloud Synced
                </span>
              </div>

              {/* Account Meta */}
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <Link
                  href="/saved"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 hover:border-[var(--accent)]/40 transition-colors"
                >
                  <div className="flex items-center justify-between text-[var(--accent)]">
                    <Heart className="h-4 w-4" />
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--muted)]" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--foreground)]">
                    {savedItems.length}
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">Saved Places</p>
                </Link>

                <Link
                  href="/plan-yatra"
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 hover:border-[var(--accent)]/40 transition-colors"
                >
                  <div className="flex items-center justify-between text-[var(--accent)]">
                    <CalendarRange className="h-4 w-4" />
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--muted)]" />
                  </div>
                  <p className="mt-2 text-xl font-bold text-[var(--foreground)]">
                    {savedItineraries.length}
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">Yatra Plans</p>
                </Link>

                <button
                  type="button"
                  onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                  className="col-span-2 sm:col-span-1 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5 text-left hover:border-[var(--accent)]/40 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[var(--accent)]">
                    <Globe className="h-4 w-4" />
                    <span className="text-[10px] font-semibold text-[var(--accent)]">
                      Switch
                    </span>
                  </div>
                  <p className="mt-2 text-base font-bold text-[var(--foreground)]">
                    {language === "en" ? "English" : "हिंदी"}
                  </p>
                  <p className="text-[11px] text-[var(--muted)]">App Language</p>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Saved Places Preview */}
          {savedItems.length > 0 && (
            <div className="rounded-3xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-[var(--foreground)]">
                  Recently Saved
                </h2>
                <Link
                  href="/saved"
                  className="text-xs font-semibold text-[var(--accent)] hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {savedItems.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 hover:opacity-80 transition-opacity"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-10 w-10 shrink-0 rounded-xl object-cover bg-[var(--surface-muted)]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[var(--muted)]">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Owner Self-Serve Listing Card (available to every signed-in user) */}
          <div className="rounded-3xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-xs">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#111111] text-white">
                  <Store className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[#111111]">
                    Own a Hotel, Dharamshala or Restaurant?
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    Request to list your property under {activePlace.name} Verified. Reviewed before going live.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setClaimOpen(true)}
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#262626] active:scale-95 transition-all cursor-pointer"
              >
                + List Your Property
              </button>
            </div>
          </div>

          {/* Normal User Contribution Card (Suggest a Temple or Destination) */}
          <div className="rounded-3xl border border-[var(--border)] bg-white p-5 sm:p-6 shadow-xs space-y-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#111111]">
                Suggest a Temple or Destination
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                Know a missing temple or sacred place in {activePlace.name}? Submit basic details — our admin reviews, edits, and publishes it.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSuggestOpen(true)}
                className="inline-flex h-10 items-center justify-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#262626] active:scale-95 transition-all cursor-pointer"
              >
                + Suggest a Temple
              </button>
              <button
                type="button"
                onClick={() => setSuggestDestOpen(true)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-[var(--border)] bg-white px-5 text-xs font-semibold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
              >
                + Suggest a Destination
              </button>
            </div>
          </div>

          {/* TeerthWise Fellow Contributor Card (shown when assigned city_moderator role) */}
          {fellow && (
            <div className="rounded-3xl border border-[#111111]/20 bg-[#fafaf9] p-5 sm:p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                    <ShieldCheck className="h-3 w-3" />
                    <span>TeerthWise Fellow</span>
                  </span>
                  <span className="text-xs text-[var(--muted)]">
                    Cities: {fellow.assignedCityIds.join(", ")}
                  </span>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#111111]/80">
                Submit temples or timing updates for your assigned cities. All submissions go to the admin preview queue and publish once approved.
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSuggestOpen(true)}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#262626] active:scale-95 transition-all cursor-pointer"
                >
                  + Add Temple (Preview)
                </button>
              </div>
            </div>
          )}

          {/* Account Actions */}
          <div className="rounded-3xl border border-[var(--border)] bg-white p-4 sm:p-5 shadow-xs space-y-2">
            <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Account &amp; Quick Links
            </div>

            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--background)] px-3.5 py-2.5 text-xs">
              <span className="text-[var(--muted)]">Account UID (for Fellow role)</span>
              <button
                type="button"
                onClick={handleCopyUid}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#111111] hover:opacity-75 cursor-pointer"
              >
                <span className="max-w-[140px] truncate">{user.uid}</span>
                {uidCopied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-[var(--muted)]" />
                )}
              </button>
            </div>

            <ClaimPlaceModal open={claimOpen} onClose={() => setClaimOpen(false)} />
            <SuggestTempleModal open={suggestOpen} onClose={() => setSuggestOpen(false)} />
            <SuggestDestinationModal open={suggestDestOpen} onClose={() => setSuggestDestOpen(false)} />

            <div className="flex items-center justify-between rounded-2xl bg-[var(--background)] px-3.5 py-2.5 text-xs">
              <span className="text-[var(--muted)]">Member Since</span>
              <span className="font-semibold text-[var(--foreground)]">
                {user.metadata?.creationTime
                  ? new Date(user.metadata.creationTime).toLocaleDateString(
                      "en-IN",
                      { day: "numeric", month: "short", year: "numeric" }
                    )
                  : "Active"}
              </span>
            </div>

            <Link
              href="/temples"
              className="flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--background)] transition-colors"
            >
              <span className="inline-flex items-center gap-2.5">
                <Compass className="h-4 w-4 text-[var(--accent)]" />
                <span>Browse Temples</span>
              </span>
              <ChevronRight className="h-4 w-4 text-[var(--muted)]" />
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center justify-between rounded-2xl bg-[var(--accent-soft)]/70 px-3.5 py-3 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent-soft)] transition-colors"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Database className="h-4 w-4" />
                  <span>Admin Dashboard</span>
                </span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}

            <button
              type="button"
              onClick={() => signOutUser()}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-xs">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--foreground)]">
            {mode === "signin" ? "Welcome Back" : "Create Your Account"}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Sign in to sync your saved temples and Yatra itineraries across devices.
          </p>

          {/* Mode Toggle */}
          <div className="mt-6 grid grid-cols-2 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
              }}
              className={cn(
                "rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer",
                mode === "signin"
                  ? "bg-white text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted)]"
              )}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={cn(
                "rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer",
                mode === "signup"
                  ? "bg-white text-[var(--foreground)] shadow-xs"
                  : "text-[var(--muted)]"
              )}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--foreground)] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-2.5 pl-10 pr-4 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/25"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              <span>
                {submitting
                  ? "Please wait..."
                  : mode === "signin"
                    ? "Sign In"
                    : "Create Account"}
              </span>
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-[var(--muted)]">
            <div className="h-px flex-1 bg-[var(--border)]" />
            <span>or</span>
            <div className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogle}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white px-6 py-2.5 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--surface)] disabled:opacity-60 cursor-pointer"
          >
            <span>Continue with Google</span>
          </button>
        </div>
      )}
    </div>
  );
}
