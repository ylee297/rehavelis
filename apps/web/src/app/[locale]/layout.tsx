import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import { SiteFooter, SkipLink } from "@/features/public-pages/site-nav";
import { isLocale, locales } from "@/shared/i18n/locales";
import "../globals.css";

// Brand fonts (BRAND.md, D-93): Fraunces for the wordmark and large titles, Manrope for text.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["600"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Rehavelis",
  description:
    "Visual-first self-assessment for muscle and tendon pain. Not a medical diagnosis.",
  icons: { icon: "/brand/favicon.svg" },
};

// Browser UI color matches the page surface (docs/design-system.md).
export const viewport: Viewport = {
  themeColor: "#f6f8f7",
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
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SkipLink />
        {children}
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
