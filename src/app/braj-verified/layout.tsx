import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

const title = "Vrindavan Hotels, Dharamshala & Veg Food | Braj Verified";
const description =
  "Browse verified Vrindavan hotels, dharamshalas with price, ashrams, pure veg restaurants, and parking with contact details and visitor reviews.";
const url = `${SITE_URL}/braj-verified`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function BrajVerifiedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
