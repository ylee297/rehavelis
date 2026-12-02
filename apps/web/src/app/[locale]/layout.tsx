import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteFooter, SkipLink } from "@/features/public-pages/site-nav";
import { isLocale, locales } from "@/shared/i18n/locales";
import "../globals.css";

// One family for headings and text (D-93): built for legibility.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  // next/font has no metrics for this family, so it cannot build an adjusted fallback.
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Rehavelis",
  description:
    "Visual-first self-assessment for muscle and tendon pain. Not a medical diagnosis.",
};

// Browser UI color matches the page surface (docs/design-system.md).
export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

// Static Export: build one copy of every page per supported locale (D-61).
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html
      lang={locale}
      className={`${atkinson.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SkipLink />
        {children}
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
