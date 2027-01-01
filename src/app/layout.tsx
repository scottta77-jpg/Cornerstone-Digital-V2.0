import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Fraunces, Instrument_Serif } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import SectionAnimObserver from "@/components/SectionAnimObserver";
import ScrollThemeController from "@/components/ScrollThemeController";
import ProgressiveEdgeBlur from "@/components/ProgressiveEdgeBlur";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import PageTransition from "@/components/PageTransition";
import PreloaderProV2 from "@/components/PreloaderProV2";
import { BRAND } from "@/lib/brand";
import "./globals.css";
import "@/components/home/hero.css";

const walsheim = localFont({
  src: [
    { path: "./fonts/walsheim-regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/walsheim-medium.otf", weight: "500", style: "normal" },
  ],
  variable: "--font-walsheim",
  display: "swap",
});

const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-geist",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const rightGroteskTight = localFont({
  src: [
    {
      path: "./fonts/rightgrotesk-tight-dark.otf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-right-tight",
  display: "swap",
});

const rightGroteskCompact = localFont({
  src: [
    {
      path: "./fonts/rightgrotesk-compact-dark.otf",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-right-compact",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: {
    default: BRAND.defaultTitle,
    template: BRAND.titleTemplate,
  },
  description: BRAND.defaultDescription,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: BRAND.defaultTitle,
    description: BRAND.defaultDescription,
    url: BRAND.url,
    siteName: BRAND.name,
    locale: BRAND.locale,
    type: "website",
    images: [
      {
        url: BRAND.ogImage,
        width: 1200,
        height: 630,
        alt: BRAND.defaultTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.defaultTitle,
    description: BRAND.defaultDescription,
    images: [BRAND.ogImage],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16", type: "image/x-icon" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

const BOOT_SCRIPT = `try{var t=localStorage.getItem('vv-theme');var bt=(t==='light'||t==='dark')?t:'dark';document.documentElement.setAttribute('data-user-theme',bt);document.documentElement.setAttribute('data-theme',bt)}catch(e){}`;

const ORG_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${BRAND.url}/#organization`,
  name: BRAND.name,
  url: BRAND.url,
  description: BRAND.defaultDescription,
  logo: `${BRAND.url}/brand/logo.svg`,
  image: `${BRAND.url}${BRAND.ogImage}`,
  email: BRAND.email,
  telephone: BRAND.phoneIntl,
  areaServed: [...BRAND.areaServed],
  sameAs: BRAND.socials.map((s) => s.href),
  knowsAbout: [
    "Website design",
    "Website redesign",
    "E-commerce websites",
    "SEO",
    "Local SEO",
    "AI search optimisation",
    "Social media management",
    "CRM and lead automation",
    "AI and business automation",
    "Website maintenance",
  ],
};

const SITE_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${BRAND.url}/#website`,
  url: BRAND.url,
  name: BRAND.name,
  description: BRAND.defaultDescription,
  publisher: { "@id": `${BRAND.url}/#organization` },
  inLanguage: BRAND.lang,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={BRAND.lang} data-theme="dark" data-user-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_LD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_LD) }}
        />
      </head>
      <body
        className={`${walsheim.variable} ${geist.variable} ${fraunces.variable} ${rightGroteskTight.variable} ${rightGroteskCompact.variable} ${instrumentSerif.variable}`}
      >
        <SmoothScroll>
          <PreloaderProV2 />
          <SectionAnimObserver />
          <ScrollThemeController />
          <ProgressiveEdgeBlur />
          <a
            href="#vv-main"
            className="fixed top-3 left-3 z-[300] -translate-y-20 rounded-full bg-fg px-5 py-2.5 text-[14px] font-medium text-bg transition-transform focus:translate-y-0"
          >
            Skip to content
          </a>
          <Navbar />
          <div id="vv-main" tabIndex={-1} className="outline-none">
            {children}
          </div>
          <Footer />
          <CookieConsent />
          <PageTransition />
        </SmoothScroll>
      </body>
    </html>
  );
}

