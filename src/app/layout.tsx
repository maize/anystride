import { PageTransition } from "@/components/PageTransition";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { ConfirmedAuthAnalytics } from "@/components/ConfirmedAuthAnalytics";
import { GA_MEASUREMENT_ID } from "@/lib/ga-id";
import { productOneLiner } from "@/lib/public-product";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://anystride.com"),
  title: {
    default: "anystride — Running plans & personal coaching",
    template: "%s · anystride",
  },
  description: productOneLiner,
  openGraph: {
    title: "anystride — Running plans & personal coaching",
    description: productOneLiner,
    url: "https://anystride.com",
    siteName: "anystride",
    type: "website",
  },
};

function Footer() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto max-w-5xl px-5 py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <p className="flex items-baseline gap-1 font-semibold">
              <span className="tracking-tight">anystride</span>
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Free training plans, a running coach directory and tools for managing athletes.
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <Link href="/races" className="transition-colors duration-300 ease-stride hover:text-foreground">
              Races
            </Link>
            <Link href="/run-clubs" className="transition-colors duration-300 ease-stride hover:text-foreground">
              Run clubs
            </Link>
            <Link
              href="/plans"
              className="transition-colors duration-300 ease-stride hover:text-foreground"
            >
              Plans
            </Link>
            <Link
              href="/guides"
              className="transition-colors duration-300 ease-stride hover:text-foreground"
            >
              Guides
            </Link>
            <Link
              href="/coaching"
              className="transition-colors duration-300 ease-stride hover:text-foreground"
            >
              Coaching
            </Link>
            <Link
              href="/editorial"
              className="transition-colors duration-300 ease-stride hover:text-foreground"
            >
              Editorial standards
            </Link>
            <Link href="/partners" className="transition-colors duration-300 ease-stride hover:text-foreground">Partner with us</Link>
            <Link href="/pricing" className="transition-colors duration-300 ease-stride hover:text-foreground">Pricing</Link>
            <Link href="/for-coaches" className="transition-colors duration-300 ease-stride hover:text-foreground">Running coach software</Link>
            <Link href="/for-creators" className="transition-colors duration-300 ease-stride hover:text-foreground">For creators</Link>
            <a href="/account" className="transition-colors duration-300 ease-stride hover:text-foreground">Coaching account</a>
            <Link
              href="/privacy"
              className="transition-colors duration-300 ease-stride hover:text-foreground"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="transition-colors duration-300 ease-stride hover:text-foreground"
            >
              Terms
            </Link>
          </nav>
        </div>
        <p className="mt-8 text-xs text-muted-foreground">
          Always consult a doctor before starting a new training program.
        </p>
      </div>
    </footer>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "anystride",
            url: "https://anystride.com",
            description:
              "Find free running plans and independent coaches. Coaches can manage athletes, assign training and sell services.",
            publisher: {
              "@type": "Organization",
              name: "anystride",
              url: "https://anystride.com",
              description: productOneLiner,
            },
          }}
        />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-foreground"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="content" className="flex-1"><PageTransition>{children}</PageTransition></main>
        <Footer />
        <SiteAnalytics gaId={GA_MEASUREMENT_ID} />
        <ConfirmedAuthAnalytics />
      </body>
    </html>
  );
}
