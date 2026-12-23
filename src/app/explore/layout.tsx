import type { Metadata } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

const title = "Places to Visit in Vrindavan, Mathura & Barsana";
const description =
  "Explore Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon — top places to visit, weather, rail hubs, distances, and interactive temple maps.";
const url = `${SITE_URL}/explore`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title, description, url, type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export default function ExploreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
