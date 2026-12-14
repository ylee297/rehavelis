"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { accountsEnabled } from "@/shared/config/features";
import { quietLink } from "@/shared/ui/styles";
import { loginHref } from "./return-path";
import { useSession } from "./session";
import { useDictionary } from "@/shared/i18n/dictionary-context";

// The one account entry point in the app header (owner's choice).
export function AccountLink({ locale }: { locale: string }) {
  if (!accountsEnabled) return null;
  return <AccountLinkInner locale={locale} />;
}

function AccountLinkInner({ locale }: { locale: string }) {
  const session = useSession();
  const pathname = usePathname();
  const t = useDictionary();

  if (session.status === "loading") return <span className="text-sm text-transparent">{t.common.logIn}</span>;

  if (session.status === "authenticated") {
    return (
      <Link href={`/${locale}/account/`} className={quietLink}>
        <span className="sr-only">{t.account.yourAccountPrefix}</span>
        {session.email}
      </Link>
    );
  }

  // Account pages lead back to the account page; other pages lead back to themselves.
  const returnPath = /\/account(\/|$)/.test(pathname) ? undefined : pathname;
  return (
    <Link href={loginHref(locale, returnPath)} className={quietLink}>
      {t.common.logIn}
    </Link>
  );
}
