import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

const title = "Vrindavan Temples: Timings, Banke Bihari & Prem Mandir";
const description =
  "Check Banke Bihari, Prem Mandir, ISKCON, Nidhivan, and 7 Thakur Ji darshan timings, summer/winter aarti schedules, rules, and map locations.";
const url = `${SITE_URL}/temples`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function TemplesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
