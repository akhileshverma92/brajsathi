"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  Clock,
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
  Sparkles,
  Star,
  ChevronRight,
  Compass,
  Store,
  XCircle,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { usePlace } from "@/components/shared/PlaceProvider";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { ClaimPlaceModal } from "@/components/shared/ClaimPlaceModal";
import { SuggestTempleModal } from "@/components/shared/SuggestTempleModal";
import { SuggestDestinationModal } from "@/components/shared/SuggestDestinationModal";
import {
  fetchMyCityModerator,
  fetchMyPlaceClaims,
  fetchMyTempleSuggestions,
} from "@/lib/firestore-data";
import type {
  CityModerator,
  PlaceClaimSubmission,
  TempleSuggestion,
} from "@/types";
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
  const [activeTab, setActiveTab] = useState<"profile" | "contributions">("profile");
  const [fellow, setFellow] = useState<CityModerator | null>(null);
  const [mySuggestions, setMySuggestions] = useState<TempleSuggestion[]>([]);
  const [myClaims, setMyClaims] = useState<PlaceClaimSubmission[]>([]);
  const [contribLoading, setContribLoading] = useState(false);
  const [uidCopied, setUidCopied] = useState(false);
  const { activePlace } = usePlace();

  const loadMyContributions = async (uid: string) => {
    setContribLoading(true);
    try {
      const [sugs, cls] = await Promise.all([
        fetchMyTempleSuggestions(uid),
        fetchMyPlaceClaims(uid),
      ]);
      setMySuggestions(sugs);
      setMyClaims(cls);
    } finally {
      setContribLoading(false);
    }
  };

  useEffect(() => {
    if (!user?.uid) {
      setFellow(null);
      setMySuggestions([]);
      setMyClaims([]);
      return;
    }
    let mounted = true;
    fetchMyCityModerator(user.uid).then((mod) => {
      if (mounted) setFellow(mod && mod.isActive ? mod : null);
    });
    loadMyContributions(user.uid);
    return () => {
      mounted = false;
    };
  }, [user?.uid]);

  const totalContribs = mySuggestions.length + myClaims.length;
  const approvedContribs =
    mySuggestions.filter((s) => s.status === "approved").length +
    myClaims.filter((c) => c.status === "approved").length;

  const contribLevel = (() => {
    if (totalContribs === 0) return null;
    if (approvedContribs >= 15) {
      return {
        label: "Master",
        badgeClass: "bg-[#111111] text-[#fbbf24]",
        ringClass: "bg-[#111111] text-[#fbbf24]",
        nextLabel: null as string | null,
        remaining: 0,
        progressPct: 100,
      };
    }
    if (approvedContribs >= 7) {
      return {
        label: "Expert",
        badgeClass: "bg-amber-100 text-amber-800 border border-amber-200",
        ringClass: "bg-amber-500 text-white",
        nextLabel: "Master",
        remaining: 15 - approvedContribs,
        progressPct: Math.round(((approvedContribs - 7) / 8) * 100),
      };
    }
    if (approvedContribs >= 3) {
      return {
        label: "Explorer",
        badgeClass: "bg-slate-100 text-slate-800 border border-slate-200",
        ringClass: "bg-slate-700 text-white",
        nextLabel: "Expert",
        remaining: 7 - approvedContribs,
        progressPct: Math.round(((approvedContribs - 3) / 4) * 100),
      };
    }
    return {
      label: "Rookie",
      badgeClass: "bg-[#f2f2f0] text-[#111111] border border-[var(--border)]",
      ringClass: "bg-[#78716c] text-white",
      nextLabel: "Explorer",
      remaining: Math.max(0, 3 - approvedContribs),
      progressPct: Math.round((approvedContribs / 3) * 100),
    };
  })();
  const pendingContribs =
    mySuggestions.filter((s) => s.status === "pending").length +
    myClaims.filter((c) => c.status === "pending").length;
  const rejectedContribs =
    mySuggestions.filter((s) => s.status === "rejected").length +
    myClaims.filter((c) => c.status === "rejected").length;

  const combinedContribs = [
    ...mySuggestions.map((s) => ({
      id: `sug-${s.id}`,
      title: s.templeName,
      subtitle: `${s.kind === "destination" ? "Destination" : s.kind === "edit" ? "Temple Edit" : "New Temple"} · ${s.destination || s.place_id}`,
      status: s.status,
      createdAt: s.createdAt,
    })),
    ...myClaims.map((c) => ({
      id: `claim-${c.id}`,
      title: c.businessName,
      subtitle: `${c.category} · ${c.destination || c.place_id}`,
      status: c.status,
      createdAt: c.createdAt,
    })),
  ].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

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
    <div className="mx-auto max-w-xl px-4 pt-4 pb-28 sm:px-6 sm:py-8">
      {authLoading ? (
        <div className="rounded-3xl border border-[var(--border)] bg-white p-10 text-center text-sm text-[var(--muted)] shadow-xs">
          Loading your profile...
        </div>
      ) : user ? (
        <div className="space-y-4">
          {/* Native App-Style Profile Header Card */}
          <div className="rounded-[28px] border border-[var(--border)] bg-white p-5 sm:p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-4">
              <div className="relative shrink-0">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || "Profile"}
                    className="h-16 w-16 sm:h-18 sm:w-18 rounded-full object-cover ring-2 ring-[#111111]/10 bg-[#f5f5f4]"
                  />
                ) : (
                  <div className="flex h-16 w-16 sm:h-18 sm:w-18 items-center justify-center rounded-full bg-[#111111] text-white font-serif text-2xl font-bold">
                    {(user.displayName || user.email || "T")[0].toUpperCase()}
                  </div>
                )}

                {contribLevel && (
                  <span
                    title={`${contribLevel.label} Contributor`}
                    aria-label={`${contribLevel.label} Contributor`}
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full ring-2 ring-white shadow-sm",
                      contribLevel.ringClass
                    )}
                  >
                    <Star className="h-3 w-3 fill-current" />
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h1 className="truncate font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#111111]">
                    {user.displayName || "TeerthWise Yatri"}
                  </h1>
                  {contribLevel && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        contribLevel.badgeClass
                      )}
                    >
                      <Star className="h-2.5 w-2.5 fill-current" />
                      {contribLevel.label}
                    </span>
                  )}
                  {isAdmin && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      Admin
                    </span>
                  )}
                  {!isAdmin && fellow && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2 py-0.5 text-[10px] font-semibold text-white">
                      <Award className="h-2.5 w-2.5" />
                      Fellow
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                  {user.email}
                </p>
              </div>
            </div>

            {/* Clean 3-Column Divided Stat Bar */}
            <div className="mt-5 grid grid-cols-3 divide-x divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[#fafaf9] py-3">
              <Link
                href="/saved"
                className="flex flex-col items-center justify-center px-2 active:opacity-70 transition-opacity"
              >
                <span className="text-lg font-bold leading-none text-[#111111]">
                  {savedItems.length}
                </span>
                <span className="mt-1 text-[11px] font-medium text-[var(--muted)]">
                  Saved
                </span>
              </Link>
              <Link
                href="/plan-yatra"
                className="flex flex-col items-center justify-center px-2 active:opacity-70 transition-opacity"
              >
                <span className="text-lg font-bold leading-none text-[#111111]">
                  {savedItineraries.length}
                </span>
                <span className="mt-1 text-[11px] font-medium text-[var(--muted)]">
                  Plans
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("contributions");
                  if (user?.uid) loadMyContributions(user.uid);
                }}
                className="flex flex-col items-center justify-center px-2 active:opacity-70 transition-opacity cursor-pointer"
              >
                <span className="text-lg font-bold leading-none text-[#111111]">
                  {totalContribs}
                </span>
                <span className="mt-1 text-[11px] font-medium text-[var(--muted)]">
                  Added
                </span>
              </button>
            </div>
          </div>

          {/* 2-Tab Segmented Switcher: Profile & Trips | Contributions */}
          <div
            role="tablist"
            aria-label="Profile sections"
            className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--border)] bg-[#f2f2f0] p-1 sm:rounded-full sm:p-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "profile"}
              onClick={() => setActiveTab("profile")}
              className={cn(
                "flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer sm:rounded-full",
                activeTab === "profile"
                  ? "bg-[#111111] text-white shadow-sm"
                  : "text-[#525252] hover:bg-white/70 hover:text-[#111111]"
              )}
            >
              <UserIcon className="h-4 w-4 shrink-0" />
              <span>Profile &amp; Trips</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "contributions"}
              onClick={() => {
                setActiveTab("contributions");
                if (user?.uid) loadMyContributions(user.uid);
              }}
              className={cn(
                "flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer sm:rounded-full",
                activeTab === "contributions"
                  ? "bg-[#111111] text-white shadow-sm"
                  : "text-[#525252] hover:bg-white/70 hover:text-[#111111]"
              )}
            >
              <Award className="h-4 w-4 shrink-0" />
              <span>Contributions</span>
              {totalContribs > 0 && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none",
                    activeTab === "contributions"
                      ? "bg-white text-[#111111]"
                      : "bg-[#111111] text-white"
                  )}
                >
                  {totalContribs}
                </span>
              )}
            </button>
          </div>

          {activeTab === "profile" ? (
            <div className="space-y-4">
              {/* Saved Places Card */}
              <div className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-xs">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]/70">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Recently Saved
                  </span>
                  <Link
                    href="/saved"
                    className="text-xs font-semibold text-[#111111] hover:underline"
                  >
                    See all
                  </Link>
                </div>

                {savedItems.length === 0 ? (
                  <Link
                    href="/temples"
                    className="flex items-center justify-between gap-3 px-4 py-4 hover:bg-[#fafaf9] active:bg-[#f2f2f0] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f2f2f0] text-[#111111]">
                        <Heart className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#111111]">
                          No saved places yet
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Tap the heart icon on temples &amp; stays
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                  </Link>
                ) : (
                  <div className="divide-y divide-[var(--border)]/70">
                    {savedItems.slice(0, 3).map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#fafaf9] active:bg-[#f2f2f0] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="h-11 w-11 shrink-0 rounded-2xl object-cover bg-[var(--surface-muted)]"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#111111]">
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
                )}
              </div>

              {/* Native Grouped Settings List: Trips & Preferences */}
              <div className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-xs">
                <div className="px-4 py-3 border-b border-[var(--border)]/70">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Trips &amp; Preferences
                  </span>
                </div>
                <div className="divide-y divide-[var(--border)]/70">
                  <Link
                    href="/plan-yatra"
                    className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#fafaf9] active:bg-[#f2f2f0] transition-colors"
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-[#111111]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f2f2f0] text-[#111111]">
                        <CalendarRange className="h-4 w-4" />
                      </span>
                      <span>My Yatra Plans</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                      <span>{savedItineraries.length}</span>
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  </Link>

                  <Link
                    href="/temples"
                    className="flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-[#fafaf9] active:bg-[#f2f2f0] transition-colors"
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-[#111111]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f2f2f0] text-[#111111]">
                        <Compass className="h-4 w-4" />
                      </span>
                      <span>Browse Temples</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-[var(--muted)]" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setLanguage(language === "en" ? "hi" : "en")}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#fafaf9] active:bg-[#f2f2f0] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-[#111111]">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#f2f2f0] text-[#111111]">
                        <Globe className="h-4 w-4" />
                      </span>
                      <span>App Language</span>
                    </span>
                    <span className="rounded-full border border-[var(--border)] bg-[#fafaf9] px-2.5 py-0.5 text-xs font-semibold text-[#111111]">
                      {language === "en" ? "English" : "हिंदी"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Native Grouped Account List */}
              <div className="overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-xs">
                <div className="px-4 py-3 border-b border-[var(--border)]/70">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Account
                  </span>
                </div>
                <div className="divide-y divide-[var(--border)]/70">
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <span className="text-[var(--muted)]">Account UID</span>
                    <button
                      type="button"
                      onClick={handleCopyUid}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#f2f2f0] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#111111] active:scale-95 transition-all cursor-pointer"
                    >
                      <span className="max-w-[130px] truncate">{user.uid}</span>
                      {uidCopied ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3 text-[var(--muted)]" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <span className="text-[var(--muted)]">Member Since</span>
                    <span className="font-semibold text-[#111111]">
                      {user.metadata?.creationTime
                        ? new Date(user.metadata.creationTime).toLocaleDateString(
                            "en-IN",
                            { day: "numeric", month: "short", year: "numeric" }
                          )
                        : "Active"}
                    </span>
                  </div>

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-[#111111] hover:bg-[#fafaf9] active:bg-[#f2f2f0] transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#111111] text-white">
                          <Database className="h-4 w-4" />
                        </span>
                        <span>Admin Dashboard</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#111111]" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Clean Full-Width Sign Out Button */}
              <button
                type="button"
                onClick={() => signOutUser()}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 active:scale-[0.99] transition-all cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Congratulations Banner when user has approved contributions */}
              {approvedContribs > 0 && (
                <div className="rounded-3xl bg-[#111111] p-5 text-white shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#111111]">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                        Congratulations!
                      </p>
                      <h2 className="font-serif text-lg font-bold text-white">
                        {approvedContribs}{" "}
                        {approvedContribs === 1
                          ? "contribution is"
                          : "contributions are"}{" "}
                        now live on TeerthWise
                      </h2>
                      <p className="text-xs leading-relaxed text-white/75">
                        Thank you for helping fellow pilgrims know before they go. Your verified updates make the community stronger!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Contributor Level Progress Card */}
              {contribLevel && (
                <div className="rounded-[24px] border border-[var(--border)] bg-white p-4 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-full",
                          contribLevel.ringClass
                        )}
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#111111]">
                          {contribLevel.label} Contributor
                        </p>
                        <p className="text-[11px] text-[var(--muted)]">
                          {contribLevel.nextLabel
                            ? `${contribLevel.remaining} more approved to reach ${contribLevel.nextLabel}`
                            : "Highest contributor rank unlocked"}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#111111]">
                      {approvedContribs} live
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f2f2f0]">
                    <div
                      className="h-full rounded-full bg-[#111111] transition-all duration-500"
                      style={{ width: `${contribLevel.progressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Contribution Stats Grid */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl border border-[var(--border)] bg-white p-3.5 text-center">
                  <p className="text-xl font-bold text-[#111111]">{totalContribs}</p>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">Total</p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-center">
                  <p className="text-xl font-bold text-emerald-700">
                    {approvedContribs}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-emerald-700">
                    Approved
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-center">
                  <p className="text-xl font-bold text-amber-700">
                    {pendingContribs}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-amber-700">
                    In Review
                  </p>
                </div>
              </div>

              {/* TeerthWise Fellow Contributor Card (when assigned city_moderator role) */}
              {fellow && (
                <div className="rounded-3xl border border-[#111111]/20 bg-[#fafaf9] p-5 shadow-xs space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                      <ShieldCheck className="h-3 w-3" />
                      <span>TeerthWise Fellow</span>
                    </span>
                    <span className="text-xs text-[var(--muted)]">
                      Cities: {fellow.assignedCityIds.join(", ")}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#111111]/80">
                    Submit temples or timing updates for your assigned cities. All submissions go to the admin preview queue and publish once approved.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSuggestOpen(true)}
                    className="inline-flex h-9 items-center justify-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white hover:bg-[#262626] cursor-pointer"
                  >
                    + Add Temple (Preview)
                  </button>
                </div>
              )}

              {/* Native 3-Tile Quick Contribute Actions */}
              <div className="rounded-[24px] border border-[var(--border)] bg-white p-4 shadow-xs space-y-3">
                <p className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                  Add to {activePlace.name}
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSuggestOpen(true)}
                    className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[#fafaf9] px-2 py-4 text-center hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-white">
                      <Compass className="h-4.5 w-4.5" />
                    </span>
                    <span className="text-[11px] font-semibold leading-tight text-[#111111]">
                      Suggest Temple
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSuggestDestOpen(true)}
                    className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[#fafaf9] px-2 py-4 text-center hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111]">
                      <Sparkles className="h-4.5 w-4.5" />
                    </span>
                    <span className="text-[11px] font-semibold leading-tight text-[#111111]">
                      Destination
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setClaimOpen(true)}
                    className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[#fafaf9] px-2 py-4 text-center hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[#111111]">
                      <Store className="h-4.5 w-4.5" />
                    </span>
                    <span className="text-[11px] font-semibold leading-tight text-[#111111]">
                      List Property
                    </span>
                  </button>
                </div>
              </div>

              {/* Submitted Contributions History & Status */}
              <div className="rounded-3xl border border-[var(--border)] bg-white p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-bold text-[#111111]">
                    Your Submissions
                  </h2>
                  {rejectedContribs > 0 && (
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      {rejectedContribs} declined
                    </span>
                  )}
                </div>

                {contribLoading ? (
                  <p className="py-6 text-center text-xs text-[var(--muted)]">
                    Loading your contributions...
                  </p>
                ) : combinedContribs.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[#fafaf9] p-6 text-center space-y-1.5">
                    <p className="text-sm font-semibold text-[#111111]">
                      No contributions yet
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Suggest a temple, destination, or list a property above to get started.
                    </p>
                  </div>
                ) : (
                  <ul className="divide-y divide-[var(--border)]">
                    {combinedContribs.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#111111]">
                            {item.title}
                          </p>
                          <p className="truncate text-xs text-[var(--muted)]">
                            {item.subtitle}
                            {item.createdAt
                              ? ` · ${new Date(item.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`
                              : ""}
                          </p>
                        </div>

                        {item.status === "approved" ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Live</span>
                          </span>
                        ) : item.status === "rejected" ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-red-50 border border-red-200 px-2.5 py-1 text-[11px] font-semibold text-red-700">
                            <XCircle className="h-3 w-3" />
                            <span>Declined</span>
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-semibold text-amber-700">
                            <Clock className="h-3 w-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          <ClaimPlaceModal
            open={claimOpen}
            onClose={() => {
              setClaimOpen(false);
              if (user?.uid) loadMyContributions(user.uid);
            }}
          />
          <SuggestTempleModal
            open={suggestOpen}
            onClose={() => {
              setSuggestOpen(false);
              if (user?.uid) loadMyContributions(user.uid);
            }}
          />
          <SuggestDestinationModal
            open={suggestDestOpen}
            onClose={() => {
              setSuggestDestOpen(false);
              if (user?.uid) loadMyContributions(user.uid);
            }}
          />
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
