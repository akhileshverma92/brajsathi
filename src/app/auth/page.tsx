"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Database,
  LogIn,
  LogOut,
  Mail,
  Lock,
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useAppContext } from "@/components/shared/AppProviders";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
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
  } = useAppContext();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: user ? "Account" : "Sign In" }]} />

      {authLoading ? (
        <div className="rounded-3xl border border-[var(--border)] bg-white p-8 text-center text-sm text-[var(--muted)]">
          Checking authentication status...
        </div>
      ) : user ? (
        <div className="rounded-3xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-serif text-xl font-bold">
              {(user.displayName || user.email || "B")[0].toUpperCase()}
            </div>
            <div>
              <h1 className="font-serif text-2xl font-bold text-[var(--foreground)]">
                {user.displayName || "Braj Yatri"}
              </h1>
              <p className="text-xs text-[var(--muted)]">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Signed in with Firebase. Your {savedItems.length} saved places and{" "}
              {savedItineraries.length} itineraries sync to your account.
            </span>
          </div>

          <div className={cn("grid grid-cols-1 gap-3", isAdmin && "sm:grid-cols-2")}>
            <Link
              href="/saved"
              className="flex min-h-[44px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            >
              View Saved Places
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[var(--accent)] bg-[var(--accent-soft)] px-4 py-2 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition-colors"
              >
                <Database className="h-4 w-4" />
                Admin Dashboard
              </Link>
            )}
          </div>

          <button
            type="button"
            onClick={() => signOutUser()}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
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
