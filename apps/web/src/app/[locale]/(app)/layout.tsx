import Link from "next/link";
import { AccountLink } from "@/features/account/account-link";

// Shared frame for app pages: a quiet header with the one account entry point.
export default async function AppLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  return (
    <>
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 px-5 pt-5">
        <Link
          href={`/${locale}/`}
          className="font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          Rehavelis
        </Link>
        <AccountLink locale={locale} />
      </header>
      {children}
    </>
  );
}
