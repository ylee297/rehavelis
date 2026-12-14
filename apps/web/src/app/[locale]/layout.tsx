import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Fraunces, Manrope, Noto_Sans_KR } from "next/font/google";
import { SiteFooter, SkipLink } from "@/features/public-pages/site-nav";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { DictionaryProvider } from "@/shared/i18n/dictionary-context";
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

// Korean text (D-97, design-system § 3). Not preloaded: the browser downloads
// only the parts of the font that a page's Korean characters need.
const notoSansKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  weight: ["400", "500", "700"],
  preload: false,
});

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: "Rehavelis",
    description: getDictionary(locale).meta.description,
    icons: { icon: "/brand/favicon.svg" },
  };
}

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
  const dictionary = getDictionary(locale);

  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${manrope.variable} ${notoSansKr.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <DictionaryProvider dictionary={dictionary}>
          <SkipLink label={dictionary.nav.skipToContent} />
          {children}
          <SiteFooter locale={locale} />
        </DictionaryProvider>
      </body>
    </html>
  );
}
