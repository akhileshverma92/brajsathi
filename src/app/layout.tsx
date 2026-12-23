import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { AppProviders } from "@/components/shared/AppProviders";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNavigation } from "@/components/layout/MobileBottomNavigation";
import { PwaInstallBanner } from "@/components/shared/PwaInstallBanner";
import { EarlyAccessGate } from "@/components/shared/EarlyAccessGate";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f5f5f4",
};

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://vrindavanchale-7969a.web.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Braj Saarthi — Mathura Vrindavan Trip & Temple Guide",
    template: "%s | Braj Saarthi",
  },
  description:
    "Plan your Mathura Vrindavan trip with verified temple darshan timings, 2-day itineraries, dharamshalas, veg food, and Barsana & Govardhan maps.",
  keywords: [
    "Braj Saarthi",
    "Vrindavan Mathura",
    "Vrindavan Uttar Pradesh",
    "Vrindavan Prem Mandir",
    "Banke Bihari Mandir Vrindavan",
    "ISKCON Temple Vrindavan",
    "Nidhivan Vrindavan",
    "Vrindavan Radha Krishna Mandir",
    "Vrindavan temples",
    "Vrindavan places to visit",
    "Mathura darshan timings",
    "Barsana Radha Rani temple",
    "Vrindavan to Barsana distance",
    "Vrindavan distance from Delhi",
    "Vrindavan nearest railway station",
    "Vrindavan Parikrama Marg",
    "Govardhan parikrama",
    "Vrindavan Yamuna Ghat",
    "Vrindavan dharamshala",
    "Vrindavan ashram",
    "Vrindavan hotels",
    "Vrindavan veg restaurant",
    "Nandgaon",
    "Braj Yatra guide",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "Braj Saarthi — Your Personal Guide to Braj",
    description:
      "First-time visitor travel companion for Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
    type: "website",
    locale: "en_IN",
    siteName: "Braj Saarthi",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "Braj Saarthi — Your Personal Guide to Braj",
    description:
      "Temple darshan timings, OpenStreetMap locations, local essentials, and Braj Yatra guides.",
  },
  verification: {
    google: "ttPIjvu-f5jqNO9Esf9OpIskoVk7BjYR8_3R9SaVDXI",
  },
};

const GLOBAL_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Braj Saarthi",
    url: SITE_URL,
    logo: `${SITE_URL}/icons/icon-512.png`,
    description:
      "Calm, verified pilgrimage and travel companion for Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Braj Saarthi",
    url: SITE_URL,
    inLanguage: ["en-IN", "hi-IN"],
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/temples?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(GLOBAL_JSON_LD).replace(/</g, "\\u003c"),
          }}
        />
        <AppProviders>
          <Suspense fallback={null}>
            <EarlyAccessGate
              chromeTop={
                <>
                  <PwaInstallBanner />
                  <Navbar />
                </>
              }
              chromeBottom={
                <>
                  <Footer />
                  <MobileBottomNavigation />
                </>
              }
            >
              {children}
            </EarlyAccessGate>
          </Suspense>
        </AppProviders>
      </body>
    </html>
  );
}
