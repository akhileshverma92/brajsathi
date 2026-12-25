"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Flame,
  Images,
  Info,
  Lightbulb,
  MapPin,
  MessageSquareText,
  Moon,
  Share2,
  ShieldAlert,
  Sun,
  Ticket,
  X,
} from "lucide-react";
import { fetchPublishedTempleVideos, fetchTempleBySlug } from "@/lib/firestore-data";
import { Temple, TempleGalleryVideo, TempleMediaItem } from "@/types";
import { SafeImage } from "@/components/shared/SafeImage";
import { SaveButton } from "@/components/shared/SaveButton";
import { VerificationBadge } from "@/components/shared/VerificationBadge";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { OpenSourceTempleMap } from "@/components/shared/OpenSourceTempleMap";
import { TempleGallery } from "@/components/temples/TempleGallery";
import { TempleReviewsSection } from "@/components/temples/TempleReviewsSection";
import { FivePointCheckCard } from "@/components/shared/FivePointCheckCard";
import { LastMileFareCard } from "@/components/shared/LastMileFareCard";
import { SuggestTempleModal } from "@/components/shared/SuggestTempleModal";
import { cn } from "@/lib/utils";

type SectionTab = "overview" | "gallery" | "reviews" | "map";

const SHOW_GALLERY_TAB = false;

function TempleDetailContent() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug;

  const [temple, setTemple] = useState<Temple | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<SectionTab>("overview");
  const [copied, setCopied] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [activeSeasonIndex, setActiveSeasonIndex] = useState(0);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [infoListTab, setInfoListTab] = useState<"rules" | "tips">("rules");
  const [showAllRules, setShowAllRules] = useState(false);
  const [showAllTips, setShowAllTips] = useState(false);
  const [detailsTab, setDetailsTab] = useState<"facilities" | "policies">("facilities");
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [galleryVideos, setGalleryVideos] = useState<TempleGalleryVideo[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let mounted = true;
    fetchTempleBySlug(slug)
      .then((res) => {
        if (!mounted) return;
        setTemple(res);
        if (SHOW_GALLERY_TAB && res?.id) {
          setVideosLoading(true);
          fetchPublishedTempleVideos(res.id)
            .then((vids) => {
              if (mounted) setGalleryVideos(vids);
            })
            .finally(() => {
              if (mounted) setVideosLoading(false);
            });
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [slug]);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    if (navigator.share && temple) {
      try {
        await navigator.share({
          title: temple.name,
          text: temple.description,
          url,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    if (navigator.clipboard && url) {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenMap = () => {
    setMapModalOpen(true);
  };

  useEffect(() => {
    if (!mapModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMapModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mapModalOpen]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
        <LoadingSkeleton className="h-64 sm:h-80 w-full rounded-[28px]" />
        <LoadingSkeleton className="h-24 w-full rounded-[24px]" />
        <LoadingSkeleton className="h-48 w-full rounded-[24px]" />
      </div>
    );
  }

  if (!temple) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Temple not found"
          description="This temple could not be found in Firestore."
          actionLabel="Browse Temples"
          actionHref="/temples"
        />
      </div>
    );
  }

  const galleryItems: TempleMediaItem[] =
    temple.gallery && temple.gallery.length > 0
      ? temple.gallery
      : temple.image
        ? [{ url: temple.image, type: "image", caption: temple.name }]
        : [];

  const tabs: { id: SectionTab; label: string; icon: typeof Compass }[] = [
    { id: "overview", label: "Overview", icon: Compass },
    ...(SHOW_GALLERY_TAB
      ? [{ id: "gallery" as const, label: "Gallery", icon: Images }]
      : []),
    { id: "reviews", label: "Public Reviews", icon: MessageSquareText },
    { id: "map", label: "Map", icon: MapPin },
  ];

  return (
    <div className="mx-auto max-w-5xl pb-28 md:pb-14 sm:px-6 lg:px-8 sm:pt-6">
      {/* Hero Cover Image with Floating Back, Share & Save */}
      <div className="relative h-60 sm:h-84 lg:h-[400px] w-full overflow-hidden bg-[var(--surface-muted)] sm:rounded-[30px] shadow-[var(--shadow-card)]">
        <SafeImage src={temple.image} alt={temple.name} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-black/25" />

        {/* Top Overlay Controls */}
        <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Go back"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[var(--foreground)] shadow-md backdrop-blur-sm hover:bg-white active:scale-95 transition-all cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share temple"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[var(--foreground)] shadow-md backdrop-blur-sm hover:bg-white active:scale-95 transition-all cursor-pointer"
            >
              {copied ? (
                <Check className="h-4.5 w-4.5 text-emerald-700" />
              ) : (
                <Share2 className="h-4.5 w-4.5" />
              )}
            </button>
            <SaveButton
              id={`temple-${temple.id}`}
              type="temple"
              title={temple.name}
              subtitle={`${temple.destination} • ${temple.category}`}
              image={temple.image}
              href={`/temples/${temple.slug}`}
              className="h-10 w-10 shadow-md"
            />
          </div>
        </div>

        {/* Verified Badge on bottom-left of temple image (cleared above overlapping sheet on mobile) */}
        <div className="absolute left-4 bottom-9 sm:bottom-4 z-20">
          <VerificationBadge status={temple.verificationStatus} />
        </div>
      </div>

      {/* Overlapping Rounded Content Sheet */}
      <div className="relative z-10 -mt-6 rounded-t-[28px] sm:rounded-[28px] sm:mt-6 bg-[var(--background)] sm:bg-white sm:border sm:border-[var(--border)] sm:shadow-[var(--shadow-card)] px-4 pt-6 pb-8 sm:p-8">
        {/* Title & Location */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-[var(--foreground)]">
                {temple.name}
              </h1>
            </div>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[var(--muted)]">
              <MapPin className="h-4 w-4 shrink-0 text-[var(--foreground)]/70" />
              <span>{temple.destination}</span>
            </p>
          </div>
        </div>

        {/* Segmented Pill Tab Switcher */}
        <div
          role="tablist"
          aria-label="Temple information sections"
          className="mt-4 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--border)] bg-[#f2f2f0] p-1 sm:mt-6 sm:rounded-full sm:p-1.5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap sm:rounded-full sm:gap-2 sm:px-4",
                  active
                    ? "bg-[#111111] text-white shadow-sm"
                    : "text-[#525252] hover:bg-white/70 hover:text-[#111111]"
                )}
              >
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0",
                    active ? "text-white" : "text-[#525252]"
                  )}
                />
                <span className="sm:hidden">
                  {tab.id === "reviews" ? "Reviews" : tab.label}
                </span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview — Calm, Scannable Monochrome Layout */}
        {activeTab === "overview" && (
          <div className="mt-4 space-y-5 sm:mt-5 sm:space-y-6">
            {/* 1. Standard TeerthWise 5-Point Check Card */}
            <FivePointCheckCard
              timings={`${temple.morningTiming} · ${temple.eveningTiming}`}
              lastVerifiedAt={temple.verification?.lastVerifiedAt ?? temple.lastUpdated}
              crowdLevel={
                temple.visitGuide?.crowdInformation ||
                "Moderate on weekdays; higher on weekends & festivals"
              }
              lastMileAccess={
                temple.lastMileAccess?.noCarZone ||
                temple.lastMileAccess?.stationExitGate ||
                temple.howToReach?.parkingInformation ||
                temple.howToReach?.nearestRailwayStation ||
                "Auto / e-rickshaw access; confirm local barricades"
              }
              nearestVerifiedLabel={`Browse verified stays & veg food in ${temple.destination}`}
              nearestVerifiedHref="/braj-verified"
              keyRules={
                temple.templeRules?.[0] ||
                temple.visitorPolicies?.mobilePhones ||
                temple.visitorPolicies?.dressCode ||
                "Modest attire recommended; follow temple staff guidance."
              }
            />

            {/* 3. Darshan Timings (Summer / Winter Switcher) */}
            <section id="sec-timings" className="scroll-mt-20 space-y-3">
              {(() => {
                const seasons = temple.timingsBreakdown || [];
                const hasSeasonalTabs = seasons.length > 1;
                const safeIdx =
                  activeSeasonIndex < seasons.length ? activeSeasonIndex : 0;
                const activeSeason = seasons[safeIdx];
                const displayMorning = activeSeason?.morning || temple.morningTiming;
                const displayEvening = activeSeason?.evening || temple.eveningTiming;

                return (
                  <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-white">
                    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--border)] bg-[#fafaf9] px-4 py-3 sm:px-5">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-[#111111]" />
                        <h2 className="text-sm sm:text-base font-semibold text-[#111111]">
                          Darshan Timings
                        </h2>
                      </div>

                      {hasSeasonalTabs ? (
                        <div
                          role="tablist"
                          aria-label="Select season timings"
                          className="inline-flex items-center rounded-full border border-[var(--border)] bg-white p-0.5"
                        >
                          {seasons.map((slot, idx) => {
                            const isActive = idx === safeIdx;
                            return (
                              <button
                                key={`${slot.season}-${idx}`}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveSeasonIndex(idx)}
                                className={cn(
                                  "rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
                                  isActive
                                    ? "bg-[#111111] text-white"
                                    : "text-[#525252] hover:text-[#111111]"
                                )}
                              >
                                {slot.season}
                              </button>
                            );
                          })}
                        </div>
                      ) : activeSeason?.season ? (
                        <span className="rounded-full bg-white border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-medium text-[#111111]">
                          {activeSeason.season}
                        </span>
                      ) : null}
                    </div>

                    <div className="grid grid-cols-1 divide-y divide-[var(--border)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                      <div className="flex items-center gap-3 px-4 py-4 sm:px-5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7f7f6] text-[#111111]">
                          <Sun className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
                            Morning
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#111111] break-words">
                            {displayMorning}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 px-4 py-4 sm:px-5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f7f7f6] text-[#111111]">
                          <Moon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted)]">
                            Evening
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-[#111111] break-words">
                            {displayEvening}
                          </p>
                        </div>
                      </div>
                    </div>

                    {activeSeason?.note &&
                      !/confirm\s+(live\s+)?(darshan\s+)?locally/i.test(activeSeason.note) && (
                        <p className="border-t border-[var(--border)] bg-[#fafaf9] px-4 py-2.5 text-xs leading-relaxed text-[var(--muted)] sm:px-5">
                          {activeSeason.note}
                        </p>
                      )}
                  </div>
                );
              })()}

              {/* Compact 3-Item Quick Fact Line */}
              <div className="flex flex-wrap gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[#fafaf9] px-3 py-1.5 font-medium text-[#111111]">
                  <Ticket className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>{temple.entryFee}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[#fafaf9] px-3 py-1.5 font-medium text-[#111111]">
                  <Compass className="h-3.5 w-3.5 text-[var(--muted)]" />
                  <span>{temple.category}</span>
                </span>
                {temple.bestVisitingTime && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[#fafaf9] px-3 py-1.5 font-medium text-[#111111]">
                    <Clock className="h-3.5 w-3.5 text-[var(--muted)]" />
                    <span>Best: {temple.bestVisitingTime}</span>
                  </span>
                )}
              </div>
            </section>

            {/* 4. About & History — Scannable with Read More */}
            <section id="sec-overview" className="scroll-mt-20 border-t border-[#ecece9] pt-6">
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                About
              </h2>
              <div className="mt-2 max-w-3xl space-y-2.5">
                <p
                  className={cn(
                    "text-sm leading-relaxed text-[#333333]",
                    !aboutExpanded && "line-clamp-3"
                  )}
                >
                  {temple.description}
                </p>
                {aboutExpanded &&
                  temple.history &&
                  temple.history !== temple.description && (
                    <p className="text-sm leading-relaxed text-[#666666]">
                      {temple.history}
                    </p>
                  )}
                {(temple.description.length > 150 ||
                  (temple.history && temple.history !== temple.description)) && (
                  <button
                    type="button"
                    onClick={() => setAboutExpanded((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#f2f2f0] px-3 py-1 text-xs font-semibold text-[#111111] hover:bg-[#e7e7e4] transition-colors cursor-pointer"
                  >
                    <span>{aboutExpanded ? "Show less" : "Read more"}</span>
                    {aboutExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </section>

            {/* 5. Aarti Schedule — Compact Tight Rows */}
            {temple.aartiInfo?.length > 0 && (
              <section id="sec-aarti" className="scroll-mt-20 border-t border-[#ecece9] pt-6">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111] mb-3">
                  Aarti Schedule
                </h2>

                <ul className="divide-y divide-[#ecece9] rounded-[24px] border border-[#e7e7e4] bg-white px-4">
                  {temple.aartiInfo.map((aarti) => (
                    <li
                      key={aarti.name}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#f7f7f6] text-[#111111]">
                          <Flame className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#111111]">
                            {aarti.name}
                          </p>
                          {aarti.description && (
                            <p className="truncate text-[11px] text-[#666666]">
                              {aarti.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-[#111111] px-2.5 py-1 text-[11px] font-semibold text-white">
                        {aarti.timing}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 6. Rules & Visitor Tips — Segmented & Progressive Disclosure */}
            {(temple.templeRules?.length > 0 || temple.visitorTips?.length > 0) &&
              (() => {
                const rules = temple.templeRules || [];
                const tips = temple.visitorTips || [];
                const hasBoth = rules.length > 0 && tips.length > 0;
                const activeList =
                  hasBoth ? infoListTab : rules.length > 0 ? "rules" : "tips";
                const items = activeList === "rules" ? rules : tips;
                const expanded =
                  activeList === "rules" ? showAllRules : showAllTips;
                const visibleItems = expanded ? items : items.slice(0, 4);
                const hiddenCount = Math.max(0, items.length - 4);

                return (
                  <section className="border-t border-[#ecece9] pt-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                        {hasBoth
                          ? "Rules & Tips"
                          : activeList === "rules"
                            ? "Rules & Etiquette"
                            : "Visitor Tips"}
                      </h2>

                      {hasBoth && (
                        <div
                          role="tablist"
                          aria-label="Rules and tips"
                          className="inline-flex rounded-full bg-[#f2f2f0] p-1"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={infoListTab === "rules"}
                            onClick={() => setInfoListTab("rules")}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                              infoListTab === "rules"
                                ? "bg-[#111111] text-white shadow-xs"
                                : "text-[#555555] hover:text-[#111111]"
                            )}
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            <span>Rules ({rules.length})</span>
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={infoListTab === "tips"}
                            onClick={() => setInfoListTab("tips")}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                              infoListTab === "tips"
                                ? "bg-[#111111] text-white shadow-xs"
                                : "text-[#555555] hover:text-[#111111]"
                            )}
                          >
                            <Lightbulb className="h-3.5 w-3.5" />
                            <span>Tips ({tips.length})</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="rounded-[24px] border border-[#e7e7e4] bg-white p-3.5 sm:p-4">
                      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {visibleItems.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2 rounded-2xl bg-[#f7f7f6] px-3 py-2 text-xs sm:text-[13px] leading-snug text-[#111111]"
                          >
                            {activeList === "rules" ? (
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111111]" />
                            ) : (
                              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#111111]" />
                            )}
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      {hiddenCount > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            activeList === "rules"
                              ? setShowAllRules((v) => !v)
                              : setShowAllTips((v) => !v)
                          }
                          className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full bg-[#f2f2f0] py-2 text-xs font-semibold text-[#111111] hover:bg-[#e7e7e4] transition-colors cursor-pointer sm:w-auto sm:px-4"
                        >
                          <span>
                            {expanded
                              ? "Show fewer"
                              : `Show ${hiddenCount} more ${activeList === "rules" ? "rules" : "tips"}`}
                          </span>
                          {expanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </section>
                );
              })()}

            {/* 7. Last-Mile Access & Fair Fare Card */}
            <div className="border-t border-[#ecece9] pt-6">
              <LastMileFareCard
                placeName={temple.name}
                lastMile={temple.lastMileAccess}
                nearestStation={temple.howToReach?.nearestRailwayStation}
                parkingNote={temple.howToReach?.parkingInformation}
                mapQuery={temple.mapQuery}
              />
            </div>

            {/* 8. Facilities & Policies — Compact Bento Grid with Tab Toggle */}
            {(temple.facilities || temple.visitorPolicies) &&
              (() => {
                const facilityEntries = temple.facilities
                  ? ([
                      ["Drinking Water", temple.facilities.drinkingWater],
                      ["Toilets", temple.facilities.toilets],
                      ["Footwear", temple.facilities.footwearStorage],
                      ["Wheelchair", temple.facilities.wheelchairAccess],
                      ["Seating", temple.facilities.seating],
                      ["Cloakroom", temple.facilities.cloakroom],
                    ].filter(([, v]) => Boolean(v)) as [string, string][])
                  : [];
                const policyEntries = temple.visitorPolicies
                  ? ([
                      ["Photography", temple.visitorPolicies.photography],
                      ["Mobile Phones", temple.visitorPolicies.mobilePhones],
                      ["Dress Code", temple.visitorPolicies.dressCode],
                      ["Luggage", temple.visitorPolicies.luggageRestrictions],
                    ].filter(([, v]) => Boolean(v)) as [string, string][])
                  : [];
                if (facilityEntries.length === 0 && policyEntries.length === 0)
                  return null;
                const hasBoth =
                  facilityEntries.length > 0 && policyEntries.length > 0;
                const currentTab = hasBoth
                  ? detailsTab
                  : facilityEntries.length > 0
                    ? "facilities"
                    : "policies";
                const entries =
                  currentTab === "facilities" ? facilityEntries : policyEntries;

                return (
                  <section className="border-t border-[#ecece9] pt-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <h2 className="font-serif text-lg sm:text-xl font-bold text-[#111111]">
                        {hasBoth
                          ? "Facilities & Policies"
                          : currentTab === "facilities"
                            ? "Temple Facilities"
                            : "Visitor Policies"}
                      </h2>
                      {hasBoth && (
                        <div
                          role="tablist"
                          aria-label="Facilities and policies"
                          className="inline-flex rounded-full bg-[#f2f2f0] p-1"
                        >
                          <button
                            type="button"
                            role="tab"
                            aria-selected={detailsTab === "facilities"}
                            onClick={() => setDetailsTab("facilities")}
                            className={cn(
                              "rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                              detailsTab === "facilities"
                                ? "bg-[#111111] text-white shadow-xs"
                                : "text-[#555555] hover:text-[#111111]"
                            )}
                          >
                            Facilities
                          </button>
                          <button
                            type="button"
                            role="tab"
                            aria-selected={detailsTab === "policies"}
                            onClick={() => setDetailsTab("policies")}
                            className={cn(
                              "rounded-full px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                              detailsTab === "policies"
                                ? "bg-[#111111] text-white shadow-xs"
                                : "text-[#555555] hover:text-[#111111]"
                            )}
                          >
                            Policies
                          </button>
                        </div>
                      )}
                    </div>

                    <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {entries.map(([label, val]) => (
                        <div
                          key={label}
                          className="rounded-2xl border border-[#ecece9] bg-white px-3.5 py-2.5"
                        >
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                            {label}
                          </dt>
                          <dd className="mt-0.5 text-xs sm:text-[13px] font-medium leading-snug text-[#111111]">
                            {val}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                );
              })()}

            {temple.lastUpdated && (
              <p className="text-xs text-[var(--muted)]">
                Last updated {temple.lastUpdated}
              </p>
            )}

            {/* Highlighted Suggest an Edit Banner at Bottom of Overview */}
            <section className="rounded-3xl bg-[#111111] p-5 sm:p-6 text-white shadow-sm">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-white/65">
                    Help Keep This Accurate
                  </p>
                  <h2 className="font-serif text-lg sm:text-xl font-bold text-white">
                    Spot changed timings or rules?
                  </h2>
                  <p className="text-xs leading-relaxed text-white/75">
                    Suggest an edit for {temple.name} — our team reviews and updates it quickly for fellow devotees.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSuggestOpen(true)}
                  className="inline-flex h-10 w-full shrink-0 items-center justify-center rounded-full bg-white px-5 text-xs font-bold text-[#111111] hover:bg-[#f2f2f0] active:scale-95 transition-all cursor-pointer sm:w-auto"
                >
                  Suggest an Edit
                </button>
              </div>
            </section>

            <SuggestTempleModal
              open={suggestOpen}
              onClose={() => setSuggestOpen(false)}
              existingTemple={temple}
            />
          </div>
        )}

        {/* Tab 2: Photos & Videos Gallery */}
        {SHOW_GALLERY_TAB && activeTab === "gallery" && (
          <div className="mt-6">
            <TempleGallery
              templeName={temple.name}
              photos={galleryItems}
              videos={galleryVideos}
              videosLoading={videosLoading}
            />
          </div>
        )}

        {/* Tab 3: Public Reviews & Community Info */}
        {activeTab === "reviews" && (
          <div className="mt-6">
            <TempleReviewsSection templeId={temple.id} templeName={temple.name} />
          </div>
        )}

        {/* Tab 3: Map, How to Reach & Nearby */}
        {activeTab === "map" && (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section
              id="sec-reach"
              className="lg:col-span-8 rounded-2xl border border-[var(--border)] bg-[var(--background)]/70 p-4 sm:p-5 space-y-4"
            >
              <h2 className="font-serif text-xl font-bold text-[var(--foreground)]">
                Temple Location on Map
              </h2>
              <OpenSourceTempleMap
                temples={[temple]}
                heightClass="h-72 sm:h-[420px]"
              />
            </section>

            <div className="lg:col-span-4 space-y-5">
              <section className="rounded-2xl border border-[var(--border)] bg-white p-5 space-y-3 shadow-xs">
                <h3 className="font-serif text-lg font-semibold text-[var(--foreground)]">
                  How to Reach
                </h3>
                {temple.howToReach &&
                  (temple.howToReach.nearestRailwayStation ||
                    temple.howToReach.nearestBusStand ||
                    temple.howToReach.airport ||
                    temple.howToReach.parkingInformation) && (
                    <dl className="space-y-2 text-xs">
                      {[
                        ["Railway Station", temple.howToReach.nearestRailwayStation],
                        ["Bus Stand", temple.howToReach.nearestBusStand],
                        ["Airport", temple.howToReach.airport],
                        ["Parking", temple.howToReach.parkingInformation],
                      ]
                        .filter(([, v]) => Boolean(v))
                        .map(([label, val]) => (
                          <div key={String(label)} className="border-b border-[var(--border)]/60 pb-1.5 last:border-0 last:pb-0">
                            <dt className="font-semibold text-[var(--foreground)]">{label}</dt>
                            <dd className="text-[var(--muted)]">{val}</dd>
                          </div>
                        ))}
                    </dl>
                  )}
                {temple.distancesFromNearby?.length > 0 ? (
                  <div className="space-y-2 pt-1">
                    {temple.distancesFromNearby.map((d) => (
                      <div
                        key={d.place}
                        className="flex items-center justify-between border-b border-[var(--border)] pb-2 text-xs last:border-0 last:pb-0"
                      >
                        <div>
                          <p className="font-medium text-[var(--foreground)]">{d.place}</p>
                          {d.estimatedTime && d.estimatedTime !== "null" && (
                            <p className="text-[var(--muted)]">{d.estimatedTime}</p>
                          )}
                        </div>
                        <span className="font-semibold text-[#111111]">{d.distance}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  !temple.howToReach?.nearestRailwayStation && (
                    <p className="text-xs text-[var(--muted)]">
                      Accessible by e-rickshaw, auto, or walking within {temple.destination}.
                    </p>
                  )
                )}
              </section>

              {temple.nearbyPlaces?.length > 0 && (
                <section
                  id="sec-nearby"
                  className="rounded-2xl border border-[var(--border)] bg-white p-5 shadow-xs"
                >
                  <h3 className="font-serif text-lg font-semibold text-[var(--foreground)]">
                    Nearby Attractions
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    {temple.nearbyPlaces.map((place) => (
                      <li
                        key={place}
                        className="rounded-xl bg-[var(--background)] px-3.5 py-2 text-[var(--foreground)]"
                      >
                        {place}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Temple Map Modal */}
      {mapModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${temple.name} on OpenStreetMap`}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <button
            type="button"
            aria-label="Close map"
            onClick={() => setMapModalOpen(false)}
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          />

          <div className="relative z-10 w-full max-w-2xl rounded-t-[28px] sm:rounded-[28px] border border-[var(--border)] bg-[var(--background)] p-4 sm:p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3 pb-3">
              <div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[var(--foreground)]">
                  {temple.name}
                </h2>
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-[var(--muted)]">
                  <MapPin className="h-3.5 w-3.5 text-[#111111]" />
                  <span>{temple.destination}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMapModalOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-white text-[var(--foreground)] hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <OpenSourceTempleMap
              temples={[temple]}
              heightClass="h-[52vh] sm:h-[420px]"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function TempleDetailClient() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-5">
          <LoadingSkeleton className="h-64 sm:h-80 w-full rounded-[28px]" />
          <LoadingSkeleton className="h-48 w-full rounded-[24px]" />
        </div>
      }
    >
      <TempleDetailContent />
    </Suspense>
  );
}
