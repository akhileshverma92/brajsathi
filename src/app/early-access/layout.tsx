import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

const title = "Early Access | Braj Saarthi — Your Guide to Braj";
const description =
  "Join early access for Braj Saarthi — verified temple timings, maps, real visitor reviews, and travel tips for Vrindavan, Mathura, Barsana & Govardhan.";
const url = `${SITE_URL}/early-access`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function EarlyAccessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
