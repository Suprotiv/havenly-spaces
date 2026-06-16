import type { Metadata } from "next";
import { Suspense } from "react";
import "leaflet/dist/leaflet.css";
import "@/index.css";
import { Providers } from "@/components/Providers";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import { ScrollToTop } from "@/components/ScrollToTop";

export const metadata: Metadata = {
  title: "StayNest – Your Second Home in a New City",
  description:
    "Professionally listed PGs, hostels, and co-living spaces. Browse with confidence, book without the noise.",
  openGraph: {
    title: "StayNest – Your Second Home in a New City",
    description:
      "Professionally listed PGs, hostels, and co-living spaces. Browse with confidence, book without the noise.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
          <Navbar />
          {children}
          <Footer />
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
