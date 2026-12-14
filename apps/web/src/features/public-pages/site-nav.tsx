import Link from "next/link";
import { getDictionary } from "@/shared/i18n/dictionaries";
import { BrandSymbol } from "@/shared/ui/brand-symbol";
import { focusRing, quietLink } from "@/shared/ui/styles";
import { LanguageSwitch } from "./language-switch";

// Skip link: the first focusable element on every page (WCAG 2.4.1, D-93).
export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#main"
      className={`sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold focus:text-primary ${focusRing}`}
    >
      {label}
    </a>
  );
}

// The horizontal logo, used in both headers: symbol plus the Fraunces wordmark (BRAND.md).
// The wordmark is HTML text so it uses the loaded font and is read as the link name.
export function Wordmark({ locale }: { locale: string }) {
  return (
    <Link
      href={`/${locale}/`}
      translate="no"
      className={`flex items-center gap-2 rounded-sm font-display text-[1.625rem] font-semibold leading-none tracking-[-0.01em] text-primary ${focusRing}`}
    >
      <BrandSymbol className="size-9" />
      Rehavelis
    </Link>
  );
}

// Header for public pages. Only the home page leads into the assessment (D-41).
export function PublicHeader({ locale }: { locale: string }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Wordmark locale={locale} />
        <LanguageSwitch locale={locale} label={getDictionary(locale).nav.language} />
      </div>
    </header>
  );
}

// Footer on every page: the information pages and the sources (D-41, D-84).
export function SiteFooter({ locale }: { locale: string }) {
  const t = getDictionary(locale).nav;
  return (
    <footer className="mt-16 border-t border-line bg-surface-subtle">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:px-6">
        <nav aria-label={t.siteInformation} className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href={`/${locale}/about/`} className={quietLink}>
            {t.about}
          </Link>
          <Link href={`/${locale}/disclaimer/`} className={quietLink}>
            {t.disclaimer}
          </Link>
          <Link href={`/${locale}/sources/`} className={quietLink}>
            {t.sources}
          </Link>
          <Link href={`/${locale}/licenses/`} className={quietLink}>
            {t.licenses}
          </Link>
        </nav>
        <p className="max-w-[70ch] text-sm text-ink-muted">{t.footerNote}</p>
      </div>
    </footer>
  );
}
