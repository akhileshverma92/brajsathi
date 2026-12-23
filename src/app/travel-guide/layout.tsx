import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

const title = "Vrindavan Trip Guide: Delhi Route, Dress & Timings";
const description =
  "Plan a smooth Vrindavan Mathura trip: how to reach from Delhi, nearest railway station, Barsana & Agra distances, dress tips, and crowd advice.";
const url = `${SITE_URL}/travel-guide`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function TravelGuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
