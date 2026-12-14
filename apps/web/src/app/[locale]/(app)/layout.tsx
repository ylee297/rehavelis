import { AccountLink } from "@/features/account/account-link";
import { LanguageSwitch } from "@/features/public-pages/language-switch";
import { Wordmark } from "@/features/public-pages/site-nav";
import { getDictionary } from "@/shared/i18n/dictionaries";

// Shared frame for app pages: the wordmark, the language switch, and the one account entry point.
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Wordmark locale={locale} />
          <div className="flex items-center gap-6">
            <LanguageSwitch locale={locale} label={getDictionary(locale).nav.language} />
            <AccountLink locale={locale} />
          </div>
        </div>
      </header>
      {children}
    </>
  );
}
