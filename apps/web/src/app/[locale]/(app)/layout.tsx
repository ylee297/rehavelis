import { AccountLink } from "@/features/account/account-link";
import { Wordmark } from "@/features/public-pages/site-nav";

// Shared frame for app pages: the wordmark and the one account entry point.
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Wordmark locale={locale} />
          <AccountLink locale={locale} />
        </div>
      </header>
      {children}
    </>
  );
}
