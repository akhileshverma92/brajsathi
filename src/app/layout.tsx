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
  themeColor: "#fffdf9",
};

export const metadata: Metadata = {
  title: {
    default: "Braj Saarthi — Your Personal Guide to Braj",
    template: "%s | Braj Saarthi",
  },
  description:
    "Explore sacred temples, darshan timings, routes, local essentials, and personalized Braj Yatra itineraries across Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
  openGraph: {
    title: "Braj Saarthi — Your Personal Guide to Braj",
    description:
      "First-time visitor travel companion for Vrindavan, Mathura, Barsana, Govardhan, and Nandgaon.",
    type: "website",
    locale: "en_IN",
    siteName: "Braj Saarthi",
  },
  verification: {
    google: "ttPIjvu-f5jqNO9Esf9OpIskoVk7BjYR8_3R9SaVDXI",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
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
